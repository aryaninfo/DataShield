import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import pdf from "html-pdf";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const userId = session.user.id;

    const scans = await db.scan.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    let htmlContent = `
      <h1>Scan History Report</h1>
      <p>Generated on: ${new Date().toLocaleString()}</p>
      <p>User: ${session.user.name || session.user.email}</p>
      <hr/>
      <h2>Scans:</h2>
      <table border="1" cellspacing="0" cellpadding="5">
        <thead>
          <tr>
            <th>Date</th>
            <th>URL</th>
            <th>Status</th>
            <th>Safe %</th>
            <th>Unsafe %</th>
            <th>IP Address</th>
            <th>Location</th>
          </tr>
        </thead>
        <tbody>
    `;

    scans.forEach((scan) => {
      htmlContent += `
        <tr>
          <td>${scan.createdAt.toLocaleString()}</td>
          <td>${scan.url}</td>
          <td>${scan.status}</td>
          <td>${scan.safe_percentage.toFixed(2)}</td>
          <td>${scan.unsafe_percentage.toFixed(2)}</td>
          <td>${scan.ip_address || "N/A"}</td>
          <td>${scan.location || "N/A"}</td>
        </tr>
      `;
    });

    htmlContent += `
        </tbody>
      </table>
    `;

    return new Promise((resolve, reject) => {
      pdf.create(htmlContent, {}).toBuffer((err, buffer) => {
        if (err) {
          console.error("Error generating PDF:", err);
          return reject(new NextResponse("Error generating PDF", { status: 500 }));
        }

        const response = new NextResponse(buffer, {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": "attachment; filename=\"scan-history.pdf\"",
          },
        });
        resolve(response);
      });
    });
  } catch (error) {
    console.error("[EXPORT_REPORT_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
