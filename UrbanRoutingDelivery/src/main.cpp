#include "router.hpp"

#include <exception>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main(int argc, char* argv[]) {
    if (argc >= 2 && std::string(argv[1]) == "--knapsack") {
        Router router(100);
        int vehicleCapacity = 50;

        if (argc > 3 && (argc - 3) % 4 != 0) {
            std::cout << "{\"status\": \"error\", \"message\": \"Cargo items must be provided as <id> <destination> <weight> <value>\"}"
                      << std::endl;
            return 1;
        }

        try {
            if (argc >= 3) {
                vehicleCapacity = std::stoi(argv[2]);
            }

            if (argc > 3) {
                for (int i = 3; i + 3 < argc; i += 4) {
                    router.addCargoItem(argv[i], argv[i + 1], std::stoi(argv[i + 2]), std::stod(argv[i + 3]));
                }
            } else {
                router.addCargoItem("C1", "Asa Norte", 10, 60.0);
                router.addCargoItem("C2", "Asa Sul", 20, 100.0);
                router.addCargoItem("C3", "Taguatinga", 30, 120.0);
                router.addCargoItem("C4", "Sudoeste", 15, 65.0);
                router.addCargoItem("C5", "Lago Sul", 25, 90.0);
                router.addCargoItem("C6", "Ceilandia", 40, 150.0);
            }
        } catch (const std::exception& e) {
            std::cout << "{\"status\": \"error\", \"message\": \"" << e.what() << "\"}" << std::endl;
            return 1;
        }

        std::cout << router.getOptimalCargoJson(vehicleCapacity) << std::endl;
        return 0;
    }

    if (argc >= 2 && std::string(argv[1]) == "--closest-pair") {
        Router router(0);

        if (argc == 2) {
            std::cout << router.getClosestPairJson() << std::endl;
            return 0;
        }

        std::vector<std::pair<std::string, std::pair<double, double>>> customPoints;

        if ((argc - 2) % 3 != 0) {
            std::cout << "{\"status\": \"error\", \"message\": \"Argumentos invalidos\"}" << std::endl;
            return 1;
        }

        try {
            for (int i = 2; i + 2 < argc; i += 3) {
                std::string id = argv[i];
                double x = std::stod(argv[i + 1]);
                double y = std::stod(argv[i + 2]);
                customPoints.push_back({id, {x, y}});
            }
            std::cout << router.getClosestPairJson(customPoints) << std::endl;
            return 0;
        } catch (const std::exception& e) {
            std::cout << "{\"status\": \"error\", \"message\": \"" << e.what() << "\"}" << std::endl;
            return 1;
        }
    }

    if (argc >= 2 && std::string(argv[1]) == "--schedule") {
        Router router(100);

        if (argc > 2) {
            if ((argc - 2) % 4 != 0) {
                std::cout << "{\"status\": \"error\", \"message\": \"Tasks must be provided as <id> <destination> <start> <end>\"}"
                          << std::endl;
                return 1;
            }

            try {
                for (int i = 2; i + 3 < argc; i += 4) {
                    router.addDeliveryTask(argv[i], argv[i + 1], std::stoi(argv[i + 2]), std::stoi(argv[i + 3]));
                }
            } catch (const std::exception&) {
                std::cout << "{\"status\": \"error\", \"message\": \"Invalid task arguments\"}" << std::endl;
                return 1;
            }
        } else {
            router.addDeliveryTask("T1", "Taguatinga", 480, 540);
            router.addDeliveryTask("T2", "Ceilandia", 500, 560);
            router.addDeliveryTask("T3", "Plano Piloto", 550, 610);
            router.addDeliveryTask("T4", "Guara", 600, 660);
            router.addDeliveryTask("T5", "Aguas Claras", 620, 680);
            router.addDeliveryTask("T6", "Asa Sul", 690, 750);
        }

        std::cout << router.getOptimalScheduleJson() << std::endl;
        return 0;
    }

    Router router(16);

    router.addRoute("Centro de Distribuicao", "Asa Norte", 8.5);
    router.addRoute("Centro de Distribuicao", "Asa Sul", 6.0);
    router.addRoute("Asa Norte", "Lago Norte", 4.2);
    router.addRoute("Asa Sul", "Lago Sul", 5.4);
    router.addRoute("Asa Norte", "Sudoeste", 7.1);
    router.addRoute("Asa Sul", "Sudoeste", 3.9);
    router.addRoute("Sudoeste", "Taguatinga", 12.3);
    router.addRoute("Taguatinga", "Ceilandia", 9.8);
    router.addRoute("Lago Sul", "Jardim Botanico", 10.5);
    router.addRoute("Lago Norte", "Sobradinho", 14.0);
    router.addRoute("Ceilandia", "Samambaia", 6.7);
    router.addLocation("Deposito Isolado");

    if (argc < 3) {
        std::cout << "{\"status\": \"error\", \"message\": \"Usage: urban_router <source> <target>\"}"
                  << std::endl;
        return 1;
    }

    const std::string source(argv[1]);
    const std::string target(argv[2]);

    std::cout << router.getShortestPathJson(source, target) << std::endl;
    return 0;
}