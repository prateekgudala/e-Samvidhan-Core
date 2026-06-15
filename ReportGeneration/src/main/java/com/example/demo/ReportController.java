package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class ReportController {

    @Autowired
    private ReportRepository reportRepository;

    // 🟢 1. THE READ ROUTE (GET)
    @GetMapping("/gateway/reports")
    public ResponseEntity<?> getAllReports() {
        System.out.println("🛡️ BACKEND HIT: Sending all records...");
        List<TransactionReport> reports = reportRepository.findAll();
        return ResponseEntity.ok(reports);
    }

    // 🔵 2. THE CREATE ROUTE (POST)
    @PostMapping("/gateway/reports")
    public ResponseEntity<?> createReport(
            @RequestBody TransactionReport report, 
            @RequestHeader(value = "X-User-Role", defaultValue = "USER") String role) {
        
        System.out.println("🛡️ BACKEND POST HIT! Java received Write Request.");
        System.out.println("🛡️ Role Badge Read By Java: [" + role + "]");

        if (!"ADMIN".equals(role)) {
            System.out.println("❌ REJECTED: Role was not ADMIN.");
            return ResponseEntity.status(403).body(Map.of(
                "status", "BLOCKED BY BACKEND RBAC", 
                "message", "Access Denied"
            ));
        }

        System.out.println("✅ APPROVED: Saving record to PostgreSQL...");
        report.setStatus("PENDING");
        TransactionReport savedReport = reportRepository.save(report); 
        
        return ResponseEntity.status(201).body(savedReport);
    }

    // 🟡 3. THE UPDATE ROUTE (PUT)
    @PutMapping("/gateway/reports/{id}")
    public ResponseEntity<?> updateReport(
            @PathVariable Long id, 
            @RequestBody TransactionReport updatedData,
            @RequestHeader(value = "X-User-Role", defaultValue = "USER") String role) {
        
        System.out.println("🛡️ BACKEND UPDATE HIT! Target ID: " + id);

        if (!"ADMIN".equals(role)) {
            System.out.println("❌ REJECTED: User lacks Edit Privileges.");
            return ResponseEntity.status(403).body(Map.of("error", "Access Denied"));
        }

        return reportRepository.findById(id).map(existingReport -> {
            existingReport.setStatus(updatedData.getStatus());
            reportRepository.save(existingReport);
            System.out.println("✅ APPROVED: Record " + id + " updated to " + updatedData.getStatus());
            return ResponseEntity.ok(existingReport);
        }).orElseGet(() -> ResponseEntity.status(404).body(null));
    }

    // 🔴 4. THE DELETE ROUTE (DELETE)
    @DeleteMapping("/gateway/reports/{id}")
    public ResponseEntity<?> deleteReport(
            @PathVariable Long id, 
            @RequestHeader(value = "X-User-Role", defaultValue = "USER") String role) {
        
        System.out.println("🛡️ BACKEND DELETE HIT! Target ID: " + id);

        if (!"ADMIN".equals(role)) {
            System.out.println("❌ REJECTED: User lacks Delete Privileges.");
            return ResponseEntity.status(403).body(Map.of(
                "status", "BLOCKED BY BACKEND RBAC", 
                "message", "Access Denied"
            ));
        }

        if (reportRepository.existsById(id)) {
            reportRepository.deleteById(id);
            System.out.println("✅ APPROVED: Record " + id + " permanently deleted.");
            return ResponseEntity.ok(Map.of("message", "Record successfully deleted"));
        } else {
            return ResponseEntity.status(404).body(Map.of("error", "Record not found"));
        }
    }
}