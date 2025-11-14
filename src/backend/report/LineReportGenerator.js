// backend/report/ReportGenerator.js
import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";

export const generateReport = async (data) => {
  const fontPath = path.resolve("fonts/NotoSansSinhala-Regular.ttf");

  const html = `
  <html>
  <head>
    <meta charset="UTF-8" />
    <style>
      @font-face {
        font-family: 'NotoSinhala';
        src: url('file://${fontPath}') format('truetype');
      }

      body {
        font-family: 'NotoSinhala';
        margin: 20px 25px;
        font-size: 13px;
      }

      /* --- Header Formatting --- */
      .title1 {
        font-size: 16px;
        text-align: center;
        font-weight: bold;
        margin: 0;
      }
      .title2 {
        font-size: 15px;
        text-align: center;
        margin: 0;
      }
      .title3 {
        font-size: 15px;
        text-align: center;
        margin: 5px 0 10px 0;
      }

      .meta {
        font-size: 12px;
        margin: 2px 0;
      }

      /* --- TABLE --- */
      table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 15px;
        font-size: 12px;
      }
      th, td {
        border: 1px solid #000;
        padding: 3px 4px;
      }
      th {
        text-align: center;
        font-weight: bold;
      }
      td {
        text-align: right;
      }
      td:first-child, td:nth-child(2) {
        text-align: center;
      }

      /* --- FOOTER SIGNATURES --- */
      .signatures {
        width: 100%;
        margin-top: 40px;
        font-size: 11px;
      }
      .sign-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 5px;
      }
      .sign-line {
        width: 30%;
        border-top: 1px solid #000;
        height: 20px;
      }
      .sign-labels {
        display: flex;
        justify-content: space-between;
        font-size: 11px;
      }
    </style>
  </head>

  <body>

    <p class="title1">සීමාසහිත මොරවක්කෝරළේ තේ නිපදවන්නන්ගේ සමූපකාර සමිතිය</p>
    <p class="title2">සමූපකාර තේ කම්හල</p>
    <p class="title3">ප්‍රවාහන මාර්ග වාර්ථාව - ${data.transportlinename}</p>

    <p class="meta">Report Issue Index: IDX-4FA0C2</p>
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
            <td>${r.nomal_leaf_weight}</td>
          </tr>`
      )
      .join("")}

        <!-- TOTAL ROW -->
        <tr style="font-weight:bold">
          <td colspan="2" style="text-align:center">මුළු එකතුව</td>
          <td>${data.records.reduce((s, r) => s + r.bag_count, 0)}</td>
          <td>${data.records.reduce((s, r) => s + r.box_count, 0)}</td>
          <td>${data.records.reduce((s, r) => s + r.total_weight, 0)}</td>
          <td>${data.records.reduce((s, r) => s + r.wathurata, 0)}</td>
          <td>${data.records.reduce((s, r) => s + r.morapuwata, 0)}</td>
          <td>${data.records.reduce((s, r) => s + r.thambimata, 0)}</td>
          <td>${data.records.reduce((s, r) => s + r.rejected, 0)}</td>
          <td>${data.records.reduce((s, r) => s + r.bag_weight, 0)}</td>
          <td>${data.records.reduce((s, r) => s + r.box_weight, 0)}</td>
          <td>${data.records.reduce((s, r) => s + r.nomal_leaf_weight, 0)}</td>
        </tr>
      </tbody>
    </table>

  </body>
  </html>
  `;

  const outputDir = path.join("reports");
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

  const outputPath = path.join(outputDir, `line-report_${Date.now()}.pdf`);

  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });

  await page.pdf({
    path: outputPath,
    format: "A4",
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: `<span></span>`,
    footerTemplate: `
    <div style="display:flex; flex-direction:column; justify-content:space-between; font-family: 'NotoSinhala'; font-size:10px; width:100%; padding:5px 25px;">

      <!-- Signature Lines -->
      <div>
      <div style="display:flex; justify-content:space-between; margin-bottom:4px; margin-top:10px;">
        <div style="width:30%; border-top:1px solid #000; height:20px;"></div>
        <div style="width:30%; border-top:1px solid #000; height:20px;"></div>
        <div style="width:30%; border-top:1px solid #000; height:20px;"></div>
      </div>

      <!-- Signature Labels -->
      <div style="display:flex; justify-content:space-between; font-size:10px;">
        <span>Authorised by (Supervisor)</span>
        <span>Authorised by (Leaf Weighting Officer)</span>
        <span>Authorised by (Bag Weighting Officer)</span>
      </div>
      </div>

      <!-- Page Number -->
      <div style="text-align:right; font-size:10px; margin-top:5px padding:20px;">
        Page <span class="pageNumber"></span> of <span class="totalPages"></span>
      </div>

    </div>
  `,
    margin: { top: "20mm", bottom: "35mm" }
  });


  await browser.close();
  return outputPath;
};
