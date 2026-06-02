const Database = require('better-sqlite3');
const db = new Database('./crime.db');

const firstNames = ['Raju', 'Suresh', 'Mahesh', 'Ramesh', 'Venkatesh', 'Girish', 'Nagaraj', 'Srinivas', 'Manjunath', 'Prakash', 'Anand', 'Kumar', 'Mohan', 'Shivakumar', 'Rajesh', 'Basavaraj', 'Umesh', 'Ganesh', 'Santosh', 'Lokesh', 'Priya', 'Kavitha', 'Suma', 'Rekha', 'Anitha', 'Savitha', 'Latha', 'Meena', 'Usha', 'Nirmala'];
const lastNames = ['Naik', 'Gowda', 'Reddy', 'Hegde', 'Rao', 'Patil', 'Nayak', 'Kumar', 'Swamy', 'Murthy', 'Shetty', 'Patel', 'Joshi', 'Desai', 'Kulkarni', 'Poojari', 'Kamath', 'Bhat', 'Achar', 'Pai'];
const districts = ['Bengaluru Urban', 'Mysuru', 'Hubballi-Dharwad', 'Mangaluru', 'Belagavi', 'Kalaburagi', 'Ballari', 'Shivamogga', 'Tumakuru', 'Vijayapura'];
const crimeTypes = ['Theft', 'Murder', 'Robbery', 'Assault', 'Fraud', 'Kidnapping', 'Cybercrime', 'Rape', 'Dacoity', 'Eve Teasing'];
const statuses = ['Open', 'Closed', 'Under Investigation', 'Chargesheeted'];
const stations = ['City Police Station', 'Market Police Station', 'Rural Police Station', 'Highway Police Station', 'Town Police Station'];
const modusOperandi = ['Broke window and entered', 'Used fake identity', 'Attacked at night', 'Online fraud via UPI', 'Threatened with weapon', 'Entered through back door', 'Posed as delivery person', 'Used stolen vehicle', 'Forged documents', 'Operated in group of three'];
const areaNames = ['City Center', 'Railway Station Area', 'Market Area', 'Old Town', 'Industrial Zone', 'Bus Stand Area', 'College Road', 'Lake Area', 'Highway Junction', 'Residential Colony'];

function randomItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomName() { return randomItem(firstNames) + ' ' + randomItem(lastNames); }
function randomDate() { const start = new Date('2023-01-01').getTime(); const end = new Date('2024-12-31').getTime(); const d = new Date(start + Math.random() * (end - start)); return d.toISOString().slice(0, 10); }
function randomFIR(district, index) { return 'KA-' + district.substring(0, 3).toUpperCase().replace(' ', '-') + '-2024-' + String(index).padStart(4, '0'); }

try {
  db.exec('DROP TABLE IF EXISTS crimes');
  db.exec('DROP TABLE IF EXISTS criminals');
  db.exec('DROP TABLE IF EXISTS hotspots');
  db.exec('DROP TABLE IF EXISTS audit_log');

  db.exec('CREATE TABLE crimes (id INTEGER PRIMARY KEY AUTOINCREMENT, fir_number TEXT UNIQUE, district TEXT, police_station TEXT, crime_type TEXT, date_of_occurrence TEXT, accused_name TEXT, accused_age INTEGER, victim_name TEXT, latitude REAL, longitude REAL, status TEXT, modus_operandi TEXT, description TEXT)');
  db.exec('CREATE TABLE criminals (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, age INTEGER, gender TEXT, district TEXT, known_associates TEXT, crime_history TEXT, risk_score INTEGER)');
  db.exec('CREATE TABLE hotspots (id INTEGER PRIMARY KEY AUTOINCREMENT, district TEXT, area_name TEXT, crime_count INTEGER, dominant_crime_type TEXT, risk_level TEXT)');
  db.exec('CREATE TABLE audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT, timestamp TEXT, user_role TEXT, input_query TEXT, sql_generated TEXT, result_count INTEGER, session_id TEXT)');

  let stmt = db.prepare('INSERT INTO crimes (fir_number, district, police_station, crime_type, date_of_occurrence, accused_name, accused_age, victim_name, latitude, longitude, status, modus_operandi, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  for (let i = 0; i < 300; i++) {
    stmt.run(randomFIR(randomItem(districts), i), randomItem(districts), randomItem(stations), randomItem(crimeTypes), randomDate(), randomName(), Math.floor(Math.random() * 38) + 18, randomName(), parseFloat((12.0 + Math.random() * 6.0).toFixed(6)), parseFloat((74.0 + Math.random() * 4.5).toFixed(6)), randomItem(statuses), randomItem(modusOperandi), 'FIR registered at ' + randomItem(stations) + ' regarding ' + randomItem(crimeTypes).toLowerCase() + ' incident');
  }

  stmt = db.prepare('INSERT INTO criminals (name, age, gender, district, known_associates, crime_history, risk_score) VALUES (?, ?, ?, ?, ?, ?, ?)');
  for (let i = 0; i < 50; i++) {
    stmt.run(randomName(), Math.floor(Math.random() * 41) + 20, i % 2 === 0 ? 'Male' : 'Female', randomItem(districts), randomName() + ', ' + randomName() + ', ' + randomName(), randomItem(crimeTypes) + ', ' + randomItem(crimeTypes), Math.floor(Math.random() * 10) + 1);
  }

  stmt = db.prepare('INSERT INTO hotspots (district, area_name, crime_count, dominant_crime_type, risk_level) VALUES (?, ?, ?, ?, ?)');
  for (let districtIndex = 0; districtIndex < districts.length; districtIndex++) {
    for (let rowIndex = 0; rowIndex < 2; rowIndex++) {
      const crimeCount = Math.floor(Math.random() * 141) + 10;
      const riskLevel = crimeCount > 100 ? 'High' : crimeCount > 50 ? 'Medium' : 'Low';
      stmt.run(districts[districtIndex], areaNames[(districtIndex * 2 + rowIndex) % areaNames.length], crimeCount, randomItem(crimeTypes), riskLevel);
    }
  }

  console.log('Database seeded successfully. 300 crimes, 50 criminals, 20 hotspots inserted.');
} catch (err) {
  console.error('Seeding failed:', err);
  process.exit(1);
}
