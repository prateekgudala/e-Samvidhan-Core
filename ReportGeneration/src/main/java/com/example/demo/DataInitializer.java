package com.example.demo;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.time.LocalDate;

@Component // Tells Spring Boot to manage this class automatically
public class DataInitializer implements CommandLineRunner {

    private final ReportRepository reportRepository;

    // Spring automatically injects our repository here (Dependency Injection!) 💉
    public DataInitializer(ReportRepository reportRepository) {
        this.reportRepository = reportRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        // Clear old data just in case
        reportRepository.deleteAll();

        // 1. Create Mock Transaction 1
        TransactionReport r1 = new TransactionReport();
        r1.setCustomerName("Alex Mercer");
        r1.setItemCategory("Electronics");
        r1.setAmount(1200.50);
        r1.setTransactionDate(LocalDate.now().minusDays(2));
        r1.setStatus("COMPLETED");

        // 2. Create Mock Transaction 2
        TransactionReport r2 = new TransactionReport();
        r2.setCustomerName("Sarah Connor");
        r2.setItemCategory("Clothing");
        r2.setAmount(85.00);
        r2.setTransactionDate(LocalDate.now().minusDays(5));
        r2.setStatus("COMPLETED");

        // 3. Create Mock Transaction 3
        TransactionReport r3 = new TransactionReport();
        r3.setCustomerName("Bruce Wayne");
        r3.setItemCategory("Electronics");
        r3.setAmount(50000.00);
        r3.setTransactionDate(LocalDate.now());
        r3.setStatus("PENDING");

        // Save them all into our H2 database vault! 🗄️⚡
        reportRepository.save(r1);
        reportRepository.save(r2);
        reportRepository.save(r3);

        System.out.println("🔥 SUCCESS: 3 Mock Transactions injected into the Database Vault! 🔥");
    }
}