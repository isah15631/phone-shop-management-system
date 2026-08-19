package com.phoneshop.backend;

import com.phoneshop.backend.model.*;
import com.phoneshop.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(
            ProductRepository productRepo,
            UserAccountRepository userRepo,
            ShopSettingsRepository settingsRepo,
            CustomerRepository customerRepo,
            SupplierRepository supplierRepo
    ) {
        return args -> {
            // 1. Seed User Accounts (including default Admin)
            if (userRepo.count() == 0) {
                UserAccount admin = new UserAccount(
                        "USR-001",
                        "admin",
                        "admin123",
                        "System Administrator",
                        "admin@applevillage.ng",
                        "+234 803 111 2233",
                        "Admin",
                        "Active",
                        "2026-08-16 10:00 AM",
                        "2026-01-01"
                );
                UserAccount cashier = new UserAccount(
                        "USR-002",
                        "cashier1",
                        "staff123",
                        "Blessing Okafor",
                        "blessing@applevillage.ng",
                        "+234 802 333 4455",
                        "Sales Staff",
                        "Active",
                        "2026-08-15 04:15 PM",
                        "2026-01-15"
                );
                UserAccount sales = new UserAccount(
                        "USR-003",
                        "sales_emeka",
                        "staff123",
                        "Emeka Davies",
                        "emeka@applevillage.ng",
                        "+234 810 555 6677",
                        "Sales Staff",
                        "Active",
                        "2026-08-14 11:20 AM",
                        "2026-02-01"
                );
                userRepo.save(admin);
                userRepo.save(cashier);
                userRepo.save(sales);
                System.out.println("Seeded database with default user accounts (admin / cashier1 / sales_emeka).");
            }

            // 2. Seed Shop Settings
            if (settingsRepo.count() == 0) {
                ShopSettings settings = new ShopSettings();
                settings.setShopName("Apple Village");
                settings.setShopAddress("14 Computer Village, Ikeja, Lagos, Nigeria");
                settings.setPhoneNumber("+234 803 000 1122");
                settings.setEmail("support@applevillage.ng");
                settings.setReceiptHeaderInfo("Official Electronics & Accessories Retailer");
                settings.setReceiptFooterInfo("Thank you for shopping with Apple Village! Warranty valid with original receipt within 7 days.");
                settings.setTaxRegistrationNumber("TIN-98765432-001");
                settings.setCurrencySymbol("₦");
                settings.setCurrencyCode("NGN");
                settings.setDefaultLowStockThreshold(5);
                settings.setEnableLowStockAlerts(true);
                settingsRepo.save(settings);
                System.out.println("Seeded database with default shop settings.");
            }

            // 3. Seed Customers (including default Walk-in customer required for POS)
            if (customerRepo.count() == 0) {
                Customer walkIn = new Customer(
                        "cust-walkin",
                        "Walk-in Customer",
                        "N/A",
                        "walkin@store.local",
                        "In-Store Counter",
                        true,
                        false,
                        "2026-01-01T00:00:00Z"
                );
                Customer c1 = new Customer(
                        "cust-001",
                        "Alhaji Musa Bello",
                        "+234 802 345 6789",
                        "musa.bello@kpmg.ng",
                        "Victoria Island, Lagos",
                        false,
                        false,
                        "2026-02-10T14:30:00Z"
                );
                Customer c2 = new Customer(
                        "cust-002",
                        "Chioma Eze",
                        "+234 813 456 7890",
                        "chioma.eze@gmail.com",
                        "Lekki Phase 1, Lagos",
                        false,
                        false,
                        "2026-03-05T09:15:00Z"
                );
                customerRepo.save(walkIn);
                customerRepo.save(c1);
                customerRepo.save(c2);
                System.out.println("Seeded database with initial customers.");
            }

            // 4. Seed Suppliers
            if (supplierRepo.count() == 0) {
                Supplier s1 = new Supplier(
                        "sup-001",
                        "iHub Global Wholesale Nigeria",
                        "+234 803 123 4567",
                        "orders@ihubwholesale.ng",
                        "Suite 14, Otigba Street, Computer Village, Ikeja, Lagos",
                        false,
                        "[\"Smartphones\", \"Feature phones\"]",
                        "[]"
                );
                Supplier s2 = new Supplier(
                        "sup-002",
                        "Oraimo Official Direct Distro",
                        "+234 812 987 6543",
                        "b2b.ng@oraimo.com",
                        "Plot 12 Commercial Avenue, Yaba, Lagos",
                        false,
                        "[\"Chargers\", \"Earphones\", \"Power banks\", \"Cables\"]",
                        "[]"
                );
                Supplier s3 = new Supplier(
                        "sup-003",
                        "Anker West Africa Hub",
                        "+234 809 112 2334",
                        "sales@anker-wa.com",
                        "Warehouse 4, Alaba International Market, Ojo, Lagos",
                        false,
                        "[\"Chargers\", \"Cables\", \"Power banks\", \"Other accessories\"]",
                        "[]"
                );
                supplierRepo.save(s1);
                supplierRepo.save(s2);
                supplierRepo.save(s3);
                System.out.println("Seeded database with initial suppliers.");
            }

            // 5. Seed Products
            if (productRepo.count() == 0) {
                Product p1 = new Product();
                p1.setId("prod-001");
                p1.setName("iPhone 15 Pro Max 256GB");
                p1.setBrand("Apple");
                p1.setModel("15 Pro Max");
                p1.setCategory("Smartphones");
                p1.setSku("APL-IP15PM-256-NT");
                p1.setCostPrice(new BigDecimal("1450000.00"));
                p1.setSellingPrice(new BigDecimal("1680000.00"));
                p1.setCurrentQuantity(12);
                p1.setMinStockLevel(3);
                p1.setDescription("Natural Titanium, Brand New Sealed with 1-Year Apple Warranty");
                p1.setIsDeactivated(false);
                p1.setStorageCapacity("256GB");
                p1.setRam("8GB");
                p1.setColour("Natural Titanium");
                p1.setNetworkType("5G");
                productRepo.save(p1);

                Product p2 = new Product();
                p2.setId("prod-002");
                p2.setName("iPhone 14 128GB Midnight");
                p2.setBrand("Apple");
                p2.setModel("iPhone 14");
                p2.setCategory("Smartphones");
                p2.setSku("APL-IP14-128-MDN");
                p2.setCostPrice(new BigDecimal("780000.00"));
                p2.setSellingPrice(new BigDecimal("890000.00"));
                p2.setCurrentQuantity(15);
                p2.setMinStockLevel(4);
                p2.setDescription("Apple iPhone 14 128GB Midnight Dual SIM");
                p2.setIsDeactivated(false);
                p2.setStorageCapacity("128GB");
                p2.setRam("6GB");
                p2.setColour("Midnight");
                p2.setNetworkType("5G");
                productRepo.save(p2);

                Product p3 = new Product();
                p3.setId("prod-003");
                p3.setName("Samsung Galaxy S24 Ultra 512GB");
                p3.setBrand("Samsung");
                p3.setModel("S24 Ultra");
                p3.setCategory("Smartphones");
                p3.setSku("SAM-S24U-512-TI");
                p3.setCostPrice(new BigDecimal("1550000.00"));
                p3.setSellingPrice(new BigDecimal("1780000.00"));
                p3.setCurrentQuantity(8);
                p3.setMinStockLevel(2);
                p3.setDescription("Titanium Black, Snapdragon 8 Gen 3 with Galaxy AI");
                p3.setIsDeactivated(false);
                p3.setStorageCapacity("512GB");
                p3.setRam("12GB");
                p3.setColour("Titanium Black");
                p3.setNetworkType("5G");
                productRepo.save(p3);

                Product p4 = new Product();
                p4.setId("prod-004");
                p4.setName("Apple 20W USB-C Power Adapter");
                p4.setBrand("Apple");
                p4.setModel("20W USB-C");
                p4.setCategory("Chargers");
                p4.setSku("ACC-APL-20W-ADPT");
                p4.setCostPrice(new BigDecimal("18000.00"));
                p4.setSellingPrice(new BigDecimal("28000.00"));
                p4.setCurrentQuantity(35);
                p4.setMinStockLevel(10);
                p4.setDescription("Original Apple 20W Fast USB-C Power Adapter UK 3-Pin");
                p4.setIsDeactivated(false);
                productRepo.save(p4);

                Product p5 = new Product();
                p5.setId("prod-005");
                p5.setName("Oraimo 20000mAh Power Bank (Toast 10)");
                p5.setBrand("Oraimo");
                p5.setModel("OPB-P204DN");
                p5.setCategory("Power banks");
                p5.setSku("ACC-ORA-PB-20K");
                p5.setCostPrice(new BigDecimal("16500.00"));
                p5.setSellingPrice(new BigDecimal("25000.00"));
                p5.setCurrentQuantity(40);
                p5.setMinStockLevel(8);
                p5.setDescription("20000mAh Massive Capacity 2.1A Fast Charging dual output");
                p5.setIsDeactivated(false);
                productRepo.save(p5);

                Product p6 = new Product();
                p6.setId("prod-006");
                p6.setName("Anker USB-C to Lightning Cable 1.8m");
                p6.setBrand("Anker");
                p6.setModel("PowerLine+ II");
                p6.setCategory("Cables");
                p6.setSku("ACC-ANK-CL-18M");
                p6.setCostPrice(new BigDecimal("9500.00"));
                p6.setSellingPrice(new BigDecimal("16000.00"));
                p6.setCurrentQuantity(25);
                p6.setMinStockLevel(5);
                p6.setDescription("MFi Certified Heavy-Duty Braided Fast Charging Cable");
                p6.setIsDeactivated(false);
                productRepo.save(p6);

                System.out.println("Seeded database with initial products & accessories.");
            }
        };
    }
}
