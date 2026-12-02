#include "knapsack.hpp"

#include <cmath>
#include <cstddef>
#include <stdexcept>

void CargoOptimizer::addItem(const std::string& id, const std::string& destination, int weight, double value) {
    if (id.empty()) {
        throw std::invalid_argument("Cargo item id must not be empty");
    }
    if (destination.empty()) {
        throw std::invalid_argument("Cargo item destination must not be empty");
    }
    if (registeredIds.count(id) > 0) {
        throw std::invalid_argument("Duplicate cargo item id: " + id);
    }
    if (weight <= 0) {
        throw std::invalid_argument("Cargo item weight must be positive");
    }
    if (!std::isfinite(value) || value < 0.0) {
        throw std::invalid_argument("Cargo item value must be finite and non-negative");
    }

    items.push_back(CargoItem{id, destination, weight, value});
    registeredIds.insert(id);
}

void CargoOptimizer::clearItems() {
    items.clear();
    registeredIds.clear();
}

const std::vector<CargoItem>& CargoOptimizer::getItems() const {
    return items;
}

KnapsackResult CargoOptimizer::optimizeCargo(int vehicleCapacity) const {
    if (vehicleCapacity < 0) {
        throw std::invalid_argument("Vehicle capacity must not be negative");
    }

    const std::size_t itemCount = items.size();
    const std::size_t capacityLimit = static_cast<std::size_t>(vehicleCapacity);

    std::vector<std::vector<double>> dp(itemCount + 1, std::vector<double>(capacityLimit + 1, 0.0));

    for (std::size_t itemIndex = 1; itemIndex <= itemCount; ++itemIndex) {
        const CargoItem& currentItem = items[itemIndex - 1];
        const std::size_t itemWeight = static_cast<std::size_t>(currentItem.weight);

        for (std::size_t currentCapacity = 0; currentCapacity <= capacityLimit; ++currentCapacity) {
            const double valueWithoutItem = dp[itemIndex - 1][currentCapacity];
            dp[itemIndex][currentCapacity] = valueWithoutItem;

            if (itemWeight <= currentCapacity) {
                const double valueWithItem = dp[itemIndex - 1][currentCapacity - itemWeight] + currentItem.value;
                if (valueWithItem > valueWithoutItem) {
                    dp[itemIndex][currentCapacity] = valueWithItem;
                }
            }
        }
    }

    std::vector<bool> isSelected(itemCount, false);
    std::size_t remainingCapacity = capacityLimit;

    for (std::size_t itemIndex = itemCount; itemIndex > 0; --itemIndex) {
        if (dp[itemIndex][remainingCapacity] != dp[itemIndex - 1][remainingCapacity]) {
            isSelected[itemIndex - 1] = true;
            remainingCapacity -= static_cast<std::size_t>(items[itemIndex - 1].weight);
        }
    }

    KnapsackResult result;
    result.capacity = vehicleCapacity;

    for (std::size_t itemIndex = 0; itemIndex < itemCount; ++itemIndex) {
        if (isSelected[itemIndex]) {
            result.selectedItems.push_back(items[itemIndex]);
            result.totalWeight += items[itemIndex].weight;
            result.totalValue += items[itemIndex].value;
        } else {
            result.rejectedItems.push_back(items[itemIndex]);
        }
    }

    return result;
}
