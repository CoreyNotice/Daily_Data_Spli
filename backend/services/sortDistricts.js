export function sortDistricts(baseData) {
  // Initialize arrays for different location categories
  const schoolDistricts = [];
  const centralDistricts = [];
  const specialDistricts = [];

  // Deep copy of baseData
  const masterFile = baseData.map(entry => ({ ...entry }));

  // Iterate over the baseData array
  baseData.forEach(entry => {
    // Extract the first two characters from Location and parse as a number
    const locationNumber = parseInt(entry.Location.substring(0, 2), 10);

    if (locationNumber >= 1 && locationNumber <= 32) {
      // Locations 01–32 = School Districts
      schoolDistricts.push({ ...entry });
    } else if (locationNumber >= 33 && locationNumber <= 99 && ![79, 85, 97].includes(locationNumber)) {
      // Locations 33–99 (excluding 79, 85, 97) = Central Districts
      centralDistricts.push({ ...entry });
    } else if ([79, 85, 97].includes(locationNumber)) {
      // Special locations
      specialDistricts.push({ ...entry });
    }
  });

  // Reduce function for totals
  const calcTotal = arr => arr.reduce((sum, item) => sum + (Number(item.Amount) || 0), 0);

  // Add "Amount total" as one object in each array
  if (schoolDistricts.length > 0) {
    schoolDistricts.push({ "Amount total": calcTotal(schoolDistricts) });
  }
  if (centralDistricts.length > 0) {
    centralDistricts.push({ "Amount total": calcTotal(centralDistricts) });
  }

// console.log("📘 School Districts:", schoolDistricts);
// console.log("🏛️ Central Districts:", centralDistricts);
// console.log("⭐ Special Districts:", specialDistricts);
// console.log("📂 Master File:", masterFile);

  return {
    specialDistricts,
    centralDistricts,
    schoolDistricts,
    masterFile
  };
}



    
