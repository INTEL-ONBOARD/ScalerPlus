// backend/report/ReportGenerator.js
import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const generateReport = async (data) => {
  let fontBase64 = "";
  try {
    const possiblePaths = [
      path.resolve(__dirname, "../fonts/NotoSansSinhala-Regular.ttf"),
      path.resolve(process.cwd(), "fonts/NotoSansSinhala-Regular.ttf"),
      path.resolve("src/backend/fonts/NotoSansSinhala-Regular.ttf"),
    ];
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        fontBase64 = fs.readFileSync(p).toString("base64");
        break;
      }
    }
  } catch (err) {
    console.error("Failed to read font for base64 embedding:", err);
  }

  const html = `
  <html>
    <head>
      <meta charset="UTF-8" />
      <style>
        @font-face {
          font-family: 'NotoSansSinhala';
          src: url('data:font/ttf;base64,${fontBase64}') format('truetype');
          font-weight: normal;
          font-style: normal;
        }
        body {
          font-family: 'NotoSansSinhala', sans-serif;
          font-size: 12px;
          margin: 10px;
        }
        h2, h3 { text-align: center; margin: 0; }
        .meta { font-size: 11px; margin-top: 8px; text-align: left; }

        table {
          border-collapse: collapse;
          width: 100%;
          margin-top: 20px;
        }
        th, td {
          border: 0.5px solid #000;
          padding: 6px 8px;
          text-align: center;
        }
        .footer {
        margin-top: 5px;
          display: flex;
          justify-content: space-between;
          font-size: 11px;
        }
          .footerSign {
          margin-top: 60px;
          display: flex;
          justify-content: space-between;
          font-size: 11px;
        }
      </style>
    </head>
    <body>
      <h2>සීමාසහිත මොරවක්කෝරළේ තේ නිපදවන්නන්ගේ සමූපකාර සමිතිය</h2>
      <h3>සමූපකාර තේ කම්හල</h3>
      <h3>ප්‍රවාහන මාර්ග වාර්ථාව - ${data.transportlinename}</h3>
      <p class="meta">Report Issue Index: </p>
      <p class="meta">Date Issued: ${data.createdAt}</p>

      <table>
        <thead>
          <tr>
            <th>අංකය</th>
            <th>සාමාජික අංකය</th>
            <th>ගෝනි(n)</th>
            <th>පෙට්ටි(n)</th>
            <th>මුළු බර</th>
            <th>වතුරට</th>
            <th>මෝරපුවට</th>
            <th>තැම්බුණු</th>
            <th>ප්‍රතික්ෂේපිත</th>
            <th>ගෝනි බර</th>
            <th>පෙට්ටි බර</th>
            <th>දළු බර</th>
          </tr>
        </thead>
        <tbody>
          ${data.records
      .map(
        (r, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${r.membernumber}</td>
                <td>${r.bag_count}</td>
                <td>${r.box_count}</td>
                <td>${r.total_weight}</td>
                <td>${r.wathurata}</td>
                <td>${r.morapuwata}</td>
                <td>${r.thambimata}</td>
                <td>${r.rejected}</td>
                <td>${r.bag_weight}</td>
                <td>${r.box_weight}</td>
                <td>${r.total_weight}</td>
              </tr>`
      )
      .join("")}
          <tr style="font-weight:normal;">
            <td colspan="2"></td>
            <td>${data.records.reduce((s, r) => s + r.bag_count, 0)}</td>
            <td>${data.records.reduce((s, r) => s + r.box_count, 0)}</td>
            <td>${data.records.reduce((s, r) => s + r.total_weight, 0)}</td>
            <td>${data.records.reduce((s, r) => s + r.wathurata, 0)}</td>
            <td>${data.records.reduce((s, r) => s + r.morapuwata, 0)}</td>
            <td>${data.records.reduce((s, r) => s + r.thambimata, 0)}</td>
            <td>${data.records.reduce((s, r) => s + r.rejected, 0)}</td>
            <td>${data.records.reduce((s, r) => s + r.bag_weight, 0)}</td>
            <td>${data.records.reduce((s, r) => s + r.box_weight, 0)}</td>
            <td>${data.records.reduce((s, r) => s + r.total_weight, 0)}</td>
          </tr>
        </tbody>
      </table>

      <div class="footerSign">
        <span>______________________________________</span>
        <span>______________________________________</span>
        <span>______________________________________</span>
      </div>
      <div class="footer">
        <span>Authorised By (Supervisor)</span>
        <span>Authorised By (Leaf Weighting Officer)</span>
        <span>Authorised By (Bag Weighting Officer)</span>
      </div>
    </body>
  </html>
  `;

  const outputDir = path.join("reports");
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

  const outputPath = path.join(outputDir, `line-report_${Date.now()}.pdf`);

  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });
  await page.pdf({ path: outputPath, format: "A4", printBackground: true });
  await browser.close();

  return outputPath;
};
