package com.example.demo;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*") // Open for integration via gateway layout
public class ReportController {

    private final ReportRepository reportRepository;

    public ReportController(ReportRepository reportRepository) {
        this.reportRepository = reportRepository;
    }

    // 🟢 1. FETCH ALL REPORTS (Accessible by both USER and ADMIN)
    @GetMapping
    public ResponseEntity<?> getAllReports(@RequestHeader(value = "X-User-Role", defaultValue = "USER") String role) {
        System.out.println("🔐 Accessing GET endpoint with Role: " + role);
        List<TransactionReport> reports = reportRepository.findAll();
        return ResponseEntity.ok(reports);
    }

    // 🛑 2. CREATE NEW REPORT (Strictly Requires ADMIN Role!)
    @PostMapping
    public ResponseEntity<?> createNewReport(
            @RequestBody TransactionReport newReport,
            @RequestHeader(value = "X-User-Role", defaultValue = "USER") String role) {
        
        System.out.println("🔐 Accessing POST endpoint with Role: " + role);
        
        // Explicit Role-Based Access Control (RBAC) Verification Check!
        if (!"ADMIN".equalsIgnoreCase(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("❌ ACCESS DENIED: You must have ADMIN privileges to generate or post transaction records.");
        }

        // If validation passes, commit transaction to PostgreSQL
        TransactionReport savedReport = reportRepository.save(newReport);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedReport);
    }

    // 📄 3. GENERATE & DOWNLOAD REAL-TIME PDF REPORT (Strictly Requires ADMIN Role!)
    @GetMapping("/download")
    public void downloadPDFReport(
            @RequestHeader(value = "X-User-Role", defaultValue = "USER") String role,
            HttpServletResponse response) throws IOException {
        
        System.out.println("🔐 Accessing PDF Generation Download with Role: " + role);
        
        // Block standard users from triggering generation workloads
        if (!"ADMIN".equalsIgnoreCase(role)) {
            response.sendError(HttpStatus.FORBIDDEN.value(), "❌ ACCESS DENIED: Only system administrators can generate document downloads.");
            return;
        }

        // 1. Configure the HTTP Response settings to tell the browser it is a PDF download
        response.setContentType("application/pdf");
        response.setHeader("Content-Disposition", "attachment; filename=eSamvidhan_Audit_Report.pdf");
        
        // 2. Extract the absolute latest data metrics from PostgreSQL
        List<TransactionReport> allReports = reportRepository.findAll();
        
        // 3. Robust Execution Framework to safely process OpenPDF operations (FIXED)
        try {
            ReportExportService exporter = new ReportExportService();
            exporter.exportToPDF(response, allReports);
        } catch (Exception e) {
            System.err.println("❌ ERROR DURING PDF ARCHITECTURE GENERATION: " + e.getMessage());
            if (!response.isCommitted()) {
                response.sendError(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Failed to generate system governance PDF audit sheet.");
            }
        }
    }
}