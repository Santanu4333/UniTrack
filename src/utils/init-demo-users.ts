// Initialize demo users in localStorage
export function initDemoUsers() {
  // Check if users already exist
  const usersData = localStorage.getItem('uams_users');
  
  if (!usersData) {
    // Default admin user
    const defaultAdminUser = {
      id: 'admin-1',
      email: 'admin@university.edu',
      password: 'AdminPass123!',
      name: 'Admin User',
      role: 'admin'
    };
    
    // Save to localStorage
    localStorage.setItem('uams_users', JSON.stringify([defaultAdminUser]));
    console.log('Demo users initialized');
  } else {
    console.log('Demo users already exist');
  }
}