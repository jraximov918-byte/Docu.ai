import { NextRequest, NextResponse } from "next/server";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { jsPDF } from "jspdf";
import { getUserId } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const { title = "DocuAI document", content = "", format = "docx" } = await request.json();

  if (format === "pdf") {
    const pdf = new jsPDF();
    pdf.setFont("helvetica");
    pdf.setFontSize(16);
    pdf.text(title, 15, 20);
    pdf.setFontSize(11);
    const lines = pdf.splitTextToSize(content, 180);
    pdf.text(lines, 15, 32);
    const bytes = new Uint8Array(pdf.output("arraybuffer"));
    return new NextResponse(bytes, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${title.replace(/[^a-z0-9]/gi, "-")}.pdf"`,
      },
    });
  }

  const doc = new Document({
    sections: [{
      children: [
        new Paragraph({ children: [new TextRun({ text: title, bold: true, size: 32 })] }),
        ...content.split("\n").map((line: string) => new Paragraph({ children: [new TextRun(line)] })),
      ],
    }],
  });
  const bytes = new Uint8Array(await Packer.toBuffer(doc));
  return new NextResponse(bytes, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${title.replace(/[^a-z0-9]/gi, "-")}.docx"`,
    },
  });
}
