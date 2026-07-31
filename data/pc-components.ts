// PC component categories and products for custom PC building
export const PC_COMPONENTS = {
  CPU: [
    { id: "cpu-1", name: "Intel Core i5-13600K", price: 12000, brand: "Intel" },
    { id: "cpu-2", name: "Intel Core i7-13700K", price: 18000, brand: "Intel" },
    { id: "cpu-3", name: "AMD Ryzen 5 5600X", price: 11000, brand: "AMD" },
    { id: "cpu-4", name: "AMD Ryzen 7 5800X", price: 16000, brand: "AMD" },
  ],
  RAM: [
    { id: "ram-1", name: "Corsair 16GB DDR4", price: 3000, brand: "Corsair" },
    { id: "ram-2", name: "G.Skill 32GB DDR4", price: 5500, brand: "G.Skill" },
    { id: "ram-3", name: "Kingston 16GB DDR5", price: 4000, brand: "Kingston" },
    { id: "ram-4", name: "Crucial 32GB DDR5", price: 7000, brand: "Crucial" },
  ],
  Storage: [
    { id: "ssd-1", name: "Samsung 970 EVO 500GB", price: 2500, brand: "Samsung" },
    { id: "ssd-2", name: "WD Black SN850 1TB", price: 5000, brand: "Western Digital" },
    { id: "ssd-3", name: "Crucial P5 Plus 1TB", price: 4500, brand: "Crucial" },
    { id: "ssd-4", name: "Kingston KC3000 2TB", price: 9000, brand: "Kingston" },
  ],
  GPU: [
    { id: "gpu-1", name: "RTX 4060 8GB", price: 15000, brand: "NVIDIA" },
    { id: "gpu-2", name: "RTX 4070 12GB", price: 28000, brand: "NVIDIA" },
    { id: "gpu-3", name: "RTX 4090 24GB", price: 65000, brand: "NVIDIA" },
    { id: "gpu-4", name: "AMD RX 6800 XT", price: 25000, brand: "AMD" },
  ],
  PSU: [
    { id: "psu-1", name: "Corsair RM650x 650W", price: 4500, brand: "Corsair" },
    { id: "psu-2", name: "EVGA SuperNOVA 850W", price: 6500, brand: "EVGA" },
    { id: "psu-3", name: "Seasonic Focus 1000W", price: 8500, brand: "Seasonic" },
    { id: "psu-4", name: "MSI MPG 750W", price: 5500, brand: "MSI" },
  ],
  Motherboard: [
    { id: "mb-1", name: "ASUS ROG STRIX Z790", price: 18000, brand: "ASUS" },
    { id: "mb-2", name: "MSI MEG Z790 ACE", price: 22000, brand: "MSI" },
    { id: "mb-3", name: "Gigabyte Z790 Master", price: 19500, brand: "Gigabyte" },
    { id: "mb-4", name: "ASRock Z790 Extreme", price: 16500, brand: "ASRock" },
  ],
}

export const PC_COMPONENT_CATEGORIES = Object.keys(PC_COMPONENTS) as Array<keyof typeof PC_COMPONENTS>
