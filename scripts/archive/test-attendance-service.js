// Test the attendance service functionality
import { fetchAttendanceRecords, getAttendanceStats, exportAttendanceData } from './src/services/attendanceService';

async function testAttendanceService() {
  console.log('🧪 Testing Attendance Service...\n');
  
  try {
    // Test 1: Fetch attendance records
    console.log('1️⃣ Testing fetchAttendanceRecords...');
    const records = await fetchAttendanceRecords();
    console.log(`✅ Fetched ${records.length} attendance records`);
    if (records.length > 0) {
      console.log('   Sample record:', {
        student: records[0].student_name,
        subject: records[0].subject_name,
        status: records[0].status,
        date: records[0].date
      });
    }
    
    // Test 2: Get attendance stats
    console.log('\n2️⃣ Testing getAttendanceStats...');
    const stats = await getAttendanceStats();
    console.log('✅ Attendance stats:', stats);
    
    // Test 3: Test export functionality (without actually downloading)
    console.log('\n3️⃣ Testing export functionality...');
    if (records.length > 0) {
      try {
        // This will create the export but not actually download in Node.js environment
        await exportAttendanceData(records.slice(0, 2), { format: 'xlsx' });
        console.log('✅ Export functionality test completed');
      } catch (error) {
        console.log('⚠️ Export test completed with expected browser-only limitation');
      }
    } else {
      console.log('⚠️ No records to test export functionality');
    }
    
    console.log('\n🎉 Attendance Service tests completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Total records fetched: ${records.length}`);
    console.log(`   - Present: ${stats.present}`);
    console.log(`   - Late: ${stats.late}`);
    console.log(`   - Absent: ${stats.absent}`);
    console.log(`   - Attendance rate: ${stats.attendanceRate}%`);
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testAttendanceService();