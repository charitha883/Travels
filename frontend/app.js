
// ===== NovaForge Preview Guard =====
const IS_PREVIEW = window.location.protocol === "about:";
if (IS_PREVIEW) {
  console.warn("Preview mode active: backend calls disabled");
}

// --- Client-Side Routing ---
        const sections = document.querySelectorAll('section');
        const navLinks = document.querySelectorAll('.nav-links a');
        const authLinks = document.querySelectorAll('.auth-links a');

        function showSection(event) {
            const hash = location.hash || '#home';
            const targetId = hash.substring(1); // Remove '#'

            sections.forEach(section => {
                section.classList.remove('active');
            });

            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.classList.add('active');
            } else {
                // Default to home if hash is invalid
                document.getElementById('home').classList.add('active');
                location.hash = '#home';
            }

            // Highlight active nav link
            navLinks.forEach(link => link.style.color = '#555');
            authLinks.forEach(link => link.style.color = '#fff'); // Reset auth links color

            const activeNavLink = document.querySelector(`.nav-links a[href="${hash}"]`);
            if (activeNavLink) {
                activeNavLink.style.color = '#007bff';
            }
            // For auth links, they have background color, so no color change on 'active'
        }

        window.addEventListener('hashchange', showSection);
        window.addEventListener('DOMContentLoaded', () => {
            showSection(); // Call on initial load
            checkAuthStatus(); // Check auth status on load
        });

        // --- Mock Backend for Authentication & Form Submissions ---
        // This object simulates a backend API. In a real application, these would be actual HTTP requests
        // to a server-side API (e.g., using fetch() or XMLHttpRequest).
        const mockBackend = {
            _users: [], // Simulates a user database in memory
            _contactInquiries: [], // Simulates contact form submissions
            _bookingInquiries: [], // Simulates booking form submissions

            // Initialize with a mock admin user
            init: function() {
                if (!this._users.find(u => u.username === 'admin')) {
                    this._users.push({ username: 'admin', email: 'admin@example.com', password: 'password', id: Date.now(), role: 'admin' });
                    console.log('Mock Backend: Initialized admin user (admin/password)');
                }
                if (!this._users.find(u => u.username === 'user1')) {
                    this._users.push({ username: 'user1', email: 'user1@example.com', password: 'password', id: Date.now() + 1, role: 'user' });
                    console.log('Mock Backend: Initialized regular user (user1/password)');
                }
            },

            // Simulate signup
            signup: async function(username, email, password) {
                console.log('Mock Backend: Attempting signup for:', username);
                await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
                if (this._users.find(u => u.username === username || u.email === email)) {
                    throw new Error('Username or Email already exists.');
                }
                const newUser = { username, email, password, id: Date.now(), role: 'user' };
                this._users.push(newUser);
                // In a real app, a JWT token would be generated and sent back
                const token = `mock-jwt-token-${newUser.id}-${newUser.role}`;
                console.log('Mock Backend: User signed up:', newUser);
                return { success: true, message: 'Signup successful!', token, user: newUser };
            },

            // Simulate login
            login: async function(username, password) {
                console.log('Mock Backend: Attempting login for:', username);
                await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
                const user = this._users.find(u => u.username === username && u.password === password);
                if (!user) {
                    throw new Error('Invalid username or password.');
                }
                // In a real app, a JWT token would be generated and sent back
                const token = `mock-jwt-token-${user.id}-${user.role}`;
                console.log('Mock Backend: User logged in:', user);
                return { success: true, message: 'Login successful!', token, user: user };
            },

            // Simulate contact form submission
            submitContact: async function(formData) {
                console.log('Mock Backend: Submitting contact form...');
                await new Promise(resolve => setTimeout(resolve, 700)); // Simulate network delay
                // In a real backend, formData would be processed (e.g., saved to database, email sent)
                const inquiry = {
                    id: Date.now(),
                    name: formData.get('name'),
                    email: formData.get('email'),
                    message: formData.get('message'),
                    attachment: formData.get('attachment') ? formData.get('attachment').name : 'No file',
                    timestamp: new Date().toISOString()
                };
                this._contactInquiries.push(inquiry);
                console.log('Mock Backend: Contact inquiry received:', inquiry);
                return { success: true, message: 'Your inquiry has been received (mock).' };
            },

            // Simulate booking form submission
            submitBooking: async function(bookingData) {
                console.log('Mock Backend: Submitting booking inquiry...');
                await new Promise(resolve => setTimeout(resolve, 600)); // Simulate network delay
                const inquiry = {
                    id: Date.now(),
                    packageName: bookingData.packageName,
                    name: bookingData.name,
                    email: bookingData.email,
                    phone: bookingData.phone,
                    travelDate: bookingData.travelDate,
                    guests: bookingData.guests,
                    timestamp: new Date().toISOString()
                };
                this._bookingInquiries.push(inquiry);
                console.log('Mock Backend: Booking inquiry received:', inquiry);
                return { success: true, message: 'Your booking inquiry has been sent (mock).' };
            }
        };

        mockBackend.init(); // Initialize mock users

        // --- Authentication Logic (Client-Side Simulation) ---
        const loggedOutView = document.getElementById('logged-out-view');
        const loggedInView = document.getElementById('logged-in-view');
        const userGreeting = document.getElementById('user-greeting');
        const logoutBtn = document.getElementById('logout-btn');
        const adminLinkNav = document.getElementById('admin-link-nav');

        function checkAuthStatus() {
            const token = localStorage.getItem('authToken');
            const username = localStorage.getItem('username');
            const userRole = localStorage.getItem('userRole');

            if (token && username) {
                loggedOutView.style.display = 'none';
                loggedInView.style.display = 'flex';
                userGreeting.textContent = `Welcome, ${username}!`;

                // Show Admin link if user is admin
                if (userRole === 'admin') {
                    adminLinkNav.style.display = 'list-item'; // For li element
                } else {
                    adminLinkNav.style.display = 'none';
                    // If regular user somehow landed on admin dashboard, redirect
                    if (location.hash === '#admin-dashboard') {
                        location.hash = '#home';
                    }
                }
            } else {
                loggedOutView.style.display = 'flex';
                loggedInView.style.display = 'none';
                userGreeting.textContent = '';
                adminLinkNav.style.display = 'none';
                // If logged out, hide admin dashboard and redirect if on it
                if (location.hash === '#admin-dashboard') {
                    location.hash = '#home';
                }
            }
        }

        // Login Form Submission
        const loginForm = document.getElementById('login-form');
        const loginStatus = document.getElementById('login-status');

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('login-username').value;
            const password = document.getElementById('login-password').value;

            loginStatus.style.display = 'none';
            loginStatus.className = 'form-status';

            try {
                // Simulate backend API call
                const response = await mockBackend.login(username, password);

                if (response.success) {
                    localStorage.setItem('authToken', response.token);
                    localStorage.setItem('username', response.user.username);
                    localStorage.setItem('userRole', response.user.role); // Store user role
                    loginStatus.textContent = response.message;
                    loginStatus.classList.add('success');
                    loginStatus.style.display = 'block';
                    loginForm.reset();
                    checkAuthStatus();
                    location.hash = '#home'; // Redirect to home or dashboard
                } else {
                    loginStatus.textContent = response.message || 'Login failed.';
                    loginStatus.classList.add('error');
                    loginStatus.style.display = 'block';
                }
            } catch (error) {
                console.error('Login error (mock):', error);
                loginStatus.textContent = error.message || 'An unexpected error occurred during login.';
                loginStatus.classList.add('error');
                loginStatus.style.display = 'block';
            }
        });

        // Signup Form Submission
        const signupForm = document.getElementById('signup-form');
        const signupStatus = document.getElementById('signup-status');

        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('signup-username').value;
            const email = document.getElementById('signup-email').value;
            const password = document.getElementById('signup-password').value;
            const confirmPassword = document.getElementById('signup-confirm-password').value;

            signupStatus.style.display = 'none';
            signupStatus.className = 'form-status';

            if (password !== confirmPassword) {
                signupStatus.textContent = 'Passwords do not match.';
                signupStatus.classList.add('error');
                signupStatus.style.display = 'block';
                return;
            }
            if (password.length < 6) {
                signupStatus.textContent = 'Password must be at least 6 characters long.';
                signupStatus.classList.add('error');
                signupStatus.style.display = 'block';
                return;
            }

            try {
                // Simulate backend API call
                const response = await mockBackend.signup(username, email, password);

                if (response.success) {
                    localStorage.setItem('authToken', response.token);
                    localStorage.setItem('username', response.user.username);
                    localStorage.setItem('userRole', response.user.role);
                    signupStatus.textContent = response.message;
                    signupStatus.classList.add('success');
                    signupStatus.style.display = 'block';
                    signupForm.reset();
                    checkAuthStatus();
                    location.hash = '#home'; // Redirect after successful signup
                } else {
                    signupStatus.textContent = response.message || 'Signup failed.';
                    signupStatus.classList.add('error');
                    signupStatus.style.display = 'block';
                }
            } catch (error) {
                console.error('Signup error (mock):', error);
                signupStatus.textContent = error.message || 'An unexpected error occurred during signup.';
                signupStatus.classList.add('error');
                signupStatus.style.display = 'block';
            }
        });

        // Logout functionality
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('authToken');
            localStorage.removeItem('username');
            localStorage.removeItem('userRole');
            checkAuthStatus();
            location.hash = '#home'; // Redirect to home after logout
        });

        // --- Contact Form Submission ---
        const contactForm = document.getElementById('contact-form');
        const contactStatus = document.getElementById('contact-status');

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            contactStatus.style.display = 'none';
            contactStatus.className = 'form-status'; // Reset classes

            const formData = new FormData(contactForm);
            const attachment = formData.get('attachment');

            // Client-side file validation (basic)
            if (attachment && attachment.size > 0) {
                const maxSize = 5 * 1024 * 1024; // 5MB
                if (attachment.size > maxSize) {
                    contactStatus.textContent = 'File size exceeds 5MB limit.';
                    contactStatus.classList.add('error');
                    contactStatus.style.display = 'block';
                    return;
                }
                console.log('Client-side: File ready for upload:', attachment.name, attachment.type, attachment.size, 'bytes');
                // In a real application, the file would be sent to the backend.
                // The backend would handle storing it (e.g., AWS S3, local file system)
                // and linking it to the contact inquiry in the database.
            }

            try {
                // Simulate backend API call
                const response = await mockBackend.submitContact(formData);

                if (response.success) {
                    contactStatus.textContent = response.message;
                    contactStatus.classList.add('success');
                    contactForm.reset();
                } else {
                    contactStatus.textContent = response.message || 'Error submitting inquiry.';
                    contactStatus.classList.add('error');
                }
                contactStatus.style.display = 'block';
            } catch (error) {
                console.error('Contact form submission error (mock):', error);
                contactStatus.textContent = 'Failed to submit inquiry. Please try again later (mock error).';
                contactStatus.classList.add('error');
                contactStatus.style.display = 'block';
            }
        });

        // --- Booking Modal Logic ---
        const bookingModal = document.getElementById('booking-modal');
        const closeButton = bookingModal.querySelector('.close-button');
        const bookNowButtons = document.querySelectorAll('.book-now');
        const modalPackageName = document.getElementById('modal-package-name');
        const bookingForm = document.getElementById('booking-form');
        const bookingStatus = document.getElementById('booking-status');

        bookNowButtons.forEach(button => {
            button.addEventListener('click', () => {
                const packageName = button.dataset.packageName;
                modalPackageName.textContent = packageName;
                bookingModal.style.display = 'flex'; // Show modal
                bookingStatus.style.display = 'none'; // Clear previous status
                bookingStatus.className = 'form-status'; // Reset status classes
                bookingForm.reset(); // Clear previous form data
            });
        });

        closeButton.addEventListener('click', () => {
            bookingModal.style.display = 'none'; // Hide modal
        });

        window.addEventListener('click', (event) => {
            if (event.target === bookingModal) {
                bookingModal.style.display = 'none'; // Hide modal if clicking outside
            }
        });

        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            bookingStatus.style.display = 'none';
            bookingStatus.className = 'form-status';

            const bookingData = {
                packageName: modalPackageName.textContent,
                name: document.getElementById('booking-name').value,
                email: document.getElementById('booking-email').value,
                phone: document.getElementById('booking-phone').value,
                travelDate: document.getElementById('booking-date').value,
                guests: parseInt(document.getElementById('booking-guests').value, 10),
            };

            // Basic client-side validation
            if (!bookingData.name || !bookingData.email || !bookingData.travelDate || bookingData.guests < 1) {
                bookingStatus.textContent = 'Please fill in all required fields.';
                bookingStatus.classList.add('error');
                bookingStatus.style.display = 'block';
                return;
            }

            try {
                // Simulate backend API call
                const response = await mockBackend.submitBooking(bookingData);

                if (response.success) {
                    bookingStatus.textContent = response.message;
                    bookingStatus.classList.add('success');
                    bookingForm.reset();
                    // Optionally, close modal after a short delay
                    setTimeout(() => {
                        bookingModal.style.display = 'none';
                    }, 2000);
                } else {
                    bookingStatus.textContent = response.message || 'Error submitting booking inquiry.';
                    bookingStatus.classList.add('error');
                }
                bookingStatus.style.display = 'block';
            } catch (error) {
                console.error('Booking form submission error (mock):', error);
                bookingStatus.textContent = 'Failed to submit booking. Please try again later (mock error).';
                bookingStatus.classList.add('error');
                bookingStatus.style.display = 'block';
            }
        });

        // Update admin username in dashboard if available
        window.addEventListener('DOMContentLoaded', () => {
            const adminUsernameSpan = document.getElementById('admin-username');
            const storedUsername = localStorage.getItem('username');
            const storedRole = localStorage.getItem('userRole');
            if (storedRole === 'admin' && storedUsername) {
                adminUsernameSpan.textContent = storedUsername;
            } else if (storedRole !== 'admin') {
                 adminUsernameSpan.textContent = 'Unauthorized User'; // Should not happen if routing works
            }
        });