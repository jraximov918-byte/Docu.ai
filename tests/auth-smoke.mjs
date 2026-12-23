import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import net from "node:net";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";

const directory = await mkdtemp(path.join(tmpdir(),"docuai-auth-"));
const dbPath = path.join(directory,"db.sqlite");
const mailDir = path.join(directory,"mail");
const port = await new Promise((resolve,reject) => {
  const server = net.createServer();
  server.on("error",reject);
  server.listen(0,"127.0.0.1",() => { const port = server.address().port; server.close(() => resolve(port)); });
});
const base = "http://127.0.0.1:" + port;
// Seed a legacy schema to verify that migration retains existing data.
const legacy = new Database(dbPath);
legacy.exec(`CREATE TABLE users(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user', plan TEXT NOT NULL DEFAULT 'FREE',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE documents(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,title TEXT NOT NULL,
 type TEXT NOT NULL DEFAULT 'Document',language TEXT NOT NULL DEFAULT 'uz',content TEXT NOT NULL,
 format TEXT NOT NULL DEFAULT 'docx',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);`);
legacy.prepare("INSERT INTO users(name,email,password_hash) VALUES(?,?,?)").run("Legacy","legacy@example.test",bcrypt.hashSync("old-password",12));
legacy.prepare("INSERT INTO documents(user_id,title,content) VALUES(1,?,?)").run("Legacy document","Preserve me");
legacy.close();
const server = spawn(process.execPath,["node_modules/next/dist/bin/next","dev","--hostname","127.0.0.1","--port",String(port)], {
  env: {...process.env, NODE_ENV:"development", NEXT_TELEMETRY_DISABLED:"1", AUTH_SECRET:randomBytes(48).toString("base64url"),
    DATABASE_PATH:dbPath, APP_URL:base, AUTH_MAIL_MODE:"file", AUTH_MAIL_DIRECTORY:mailDir, AUTH_TRUSTED_IP_HEADER:""},
  stdio:["ignore","pipe","pipe"],
});
let logs = "";
for (const stream of [server.stdout,server.stderr]) stream.on("data",chunk => { logs = (logs + chunk.toString()).slice(-16000); });
let db;
const delay = ms => new Promise(r=>setTimeout(r,ms));
async function call(route, { method = "POST", body, cookie, origin, status = 200 } = {}) {
  const response = await fetch(base+route,{method,headers:{
    ...(body !== undefined ? {"Content-Type":"application/json"} : {}),
    ...(cookie ? {Cookie:cookie} : {}),
    ...(origin ? {Origin:origin} : {}),
  }, ...(body !== undefined ? {body:JSON.stringify(body)} : {}), signal:AbortSignal.timeout(30000)});
  const raw = await response.text();
  assert.equal(response.status,status,method+" "+route+" => "+raw.slice(0,300));
  return {data:JSON.parse(raw),cookie:response.headers.get("set-cookie")};
}
const auth = (mode,body,status=200,other={}) => call("/api/auth/"+mode,{body,status,...other});
const docs = (cookie,status=200) => call("/api/documents",{method:"GET",cookie,status});
const cookieValue = response => {
  assert.match(response.cookie,/HttpOnly/i);
  assert.match(response.cookie,/SameSite=Lax/i);
  assert.match(response.cookie,/Max-Age=604800/i);
  return response.cookie.split(";")[0];
};
const seen = new Set();
async function tokenFor(email,purpose) {
  const files = await readdir(mailDir);
  for (const file of files) {
    if (seen.has(file)) continue;
    const item = JSON.parse(await readFile(path.join(mailDir,file),"utf8"));
    const params = new URLSearchParams(new URL(item.link).hash.slice(1));
    if (item.to === email && params.get("mode") === purpose) {
      seen.add(file);
      return params.get("token");
    }
  }
  assert.fail("Missing test mail for "+purpose);
}
try {
  for (let attempt=0;;attempt++) {
    if (server.exitCode !== null || attempt > 100) throw new Error("Test server did not start");
    try { const response=await fetch(base+"/api/documents",{signal:AbortSignal.timeout(5000)}); if(response.status===401)break; } catch {}
    await delay(500);
  }
  db = new Database(dbPath);
  assert.equal(db.prepare("SELECT title FROM documents WHERE user_id=1").get().title,"Legacy document");
  assert.equal(db.prepare("SELECT email_verified_at FROM users WHERE id=1").get().email_verified_at,null);
  const email = "one@example.test";
  const password = "Example password 1!";
  const changedPassword = "New password 123!";
  await auth("register",{name:"One",email,password:"short"},400);
  await auth("register",{name:"One",email,password},403,{origin:"https://unrelated.example"});
  const registered=await auth("register",{name:"One",email,password},202);
  assert.equal(registered.cookie,null);
  const row=db.prepare("SELECT id,password_hash,email_verified_at FROM users WHERE email=?").get(email);
  assert.equal(row.email_verified_at,null);
  assert.notEqual(row.password_hash,password);
  assert.equal(bcrypt.compareSync(password,row.password_hash),true);
  await auth("login",{email,password},403);
  await docs(undefined,401);
  const verify=await tokenFor(email,"verify");
  assert.equal(db.prepare("SELECT 1 FROM auth_challenges WHERE token_hash=?").get(verify),undefined);
  await auth("verify",{token:verify,password:"wrong"},400);
  await auth("verify",{token:verify,password});
  await auth("verify",{token:verify,password},400);
  let first=cookieValue(await auth("login",{email,password}));
  const second=cookieValue(await auth("login",{email,password}));
  assert.notEqual(first,second);
  assert.equal(db.prepare("SELECT 1 FROM auth_sessions WHERE token_hash=?").get(first.split("=")[1]),undefined);
  const saved=await call("/api/documents",{body:{title:"Private",content:"Test document"},cookie:first,status:201});
  assert.equal((await docs(first)).data.documents.length,1);
  // Another verified user cannot read or delete the first user's documents.
  const other="two@example.test";
  await auth("register",{name:"Two",email:other,password},202);
  await auth("verify",{token:await tokenFor(other,"verify"),password});
  const otherCookie=cookieValue(await auth("login",{email:other,password}));
  assert.equal((await docs(otherCookie)).data.documents.length,0);
  assert.equal((await call("/api/documents/"+saved.data.id,{method:"DELETE",cookie:otherCookie})).data.deleted,false);
  await call("/api/documents",{body:{title:"Cross site",content:"No"},cookie:first,origin:"https://unrelated.example",status:403});
  const logout=await call("/api/auth/logout",{cookie:first});
  assert.match(logout.cookie,/Max-Age=0/i);
  await docs(first,401);
  await docs(second);
  first=cookieValue(await auth("login",{email,password}));
  await auth("forgot",{email},202);
  const reset=await tokenFor(email,"reset");
  await auth("reset",{token:reset,password:changedPassword});
  await auth("reset",{token:reset,password:changedPassword},400);
  await docs(first,401); await docs(second,401);
  await auth("login",{email,password},401);
  const renewed=cookieValue(await auth("login",{email,password:changedPassword}));
  assert.equal((await docs(renewed)).data.documents[0].title,"Private");
  // Expired links, resend and legacy migration.
  await auth("resend",{email:"legacy@example.test"},202);
  const expired=await tokenFor("legacy@example.test","verify");
  db.prepare("UPDATE auth_challenges SET expires_at=0 WHERE user_id=1").run();
  await auth("verify",{token:expired,password:"old-password"},400);
  await auth("resend",{email:"legacy@example.test"},202);
  await auth("verify",{token:await tokenFor("legacy@example.test","verify"),password:"old-password"});
  const legacyCookie=cookieValue(await auth("login",{email:"legacy@example.test",password:"old-password"}));
  assert.equal((await docs(legacyCookie)).data.documents[0].title,"Legacy document");
  // Password-reset request responses do not disclose account existence.
  const unknown=await auth("forgot",{email:"unknown@example.test"},202);
  const known=await auth("forgot",{email:other},202);
  assert.deepEqual(unknown.data,known.data);
  for(let n=0;n<10;n++) await auth("login",{email:"missing@example.test",password:"bad"},401);
  await auth("login",{email:"missing@example.test",password:"bad"},429);
  // Forced expiry rejects a previously valid session.
  db.prepare("UPDATE auth_sessions SET expires_at=0 WHERE user_id=?").run(row.id);
  await docs(renewed,401);
  console.log("PASS: registration, email verification, bcrypt, session cookie, multi-user isolation, CSRF, logout revocation, password reset, legacy migration, expiry, rate limiting.");
} catch (error) {
  console.error(logs);
  throw error;
} finally {
  db?.close();
  server.kill("SIGTERM");
  await new Promise(resolve => { if (server.exitCode !== null) resolve(); else server.once("exit",resolve); });
  await rm(directory,{recursive:true,force:true});
}
