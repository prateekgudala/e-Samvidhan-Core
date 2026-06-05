package com.example.demo;

import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

public class ReportExportService {

    // Added DocumentException to the throws signature! 🛠️
    public void exportToPDF(HttpServletResponse response, List<TransactionReport> reports) throws DocumentException, IOException {
        Document document = new Document(PageSize.A4);
        PdfWriter.getInstance(document, response.getOutputStream());
        
        document.open();
        
        // 🏛️ Add Document Header Branding
        Font fontTitle = FontFactory.getFont(FontFactory.HELVETICA_BOLD);
        fontTitle.setSize(18);
        Paragraph title = new Paragraph("e-Samvidhan Governance & Transaction Audit Report", fontTitle);
        title.setAlignment(Paragraph.ALIGN_CENTER);
        document.add(title);
        document.add(new Paragraph(" Generated via Distributed Core Engine Intermediary \n\n"));

        // 📊 Create a Structured Data Table
        PdfPTable table = new PdfPTable(4); // 4 Columns
        table.setWidthPercentage(100);
        
        // Table Headers
        table.addCell("ID");
        table.addCell("Client / Citizen");
        table.addCell("Category");
        table.addCell("Amount Balance");

        // Populate Table Rows from PostgreSQL list
        for (TransactionReport report : reports) {
            table.addCell(String.valueOf(report.getId()));
            table.addCell(report.getCustomerName());
            table.addCell(report.getItemCategory());
            table.addCell(String.valueOf(report.getAmount()));
        }

        document.add(table);
        document.close();
    }
}