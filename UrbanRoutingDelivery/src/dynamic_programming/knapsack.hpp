#pragma once

#include <string>
#include <unordered_set>
#include <vector>

struct CargoItem {
    std::string id;
    std::string destination;
    int weight = 0;
    double value = 0.0;
};

struct KnapsackResult {
    std::vector<CargoItem> selectedItems;
    std::vector<CargoItem> rejectedItems;
    int totalWeight = 0;
    double totalValue = 0.0;
    int capacity = 0;
};

class CargoOptimizer {
public:
    void addItem(const std::string& id, const std::string& destination, int weight, double value);
    void clearItems();
    const std::vector<CargoItem>& getItems() const;
    KnapsackResult optimizeCargo(int vehicleCapacity) const;

private:
    std::vector<CargoItem> items;
    std::unordered_set<std::string> registeredIds;
};
