// Data Structures
let donors = [];
let recipients = [];
let donations = [];
let currentDonorDiseases = [];

// Team Information
const teamInfo = {
    name: "LifeStream",
    version: "4.0",
    members: [
        "Abdullah Yasser Ibrahim",
        "Youssef El Sayed",
        "Momen Mohamed",
        "Youssef Mohamed"
    ],
    created: "2026"
};

// Initialize Application
document.addEventListener('DOMContentLoaded', function () {
    loadAllData();
    initializeBloodTypes();
    initializeValidation();
    updateDashboard();
    initializeTeamSection();
});

// Initialize Team Section
function initializeTeamSection() {
    const teamNamesElement = document.querySelector('.team-names');
    if (teamNamesElement) {
        teamNamesElement.innerHTML = teamInfo.members.join(' - ');
    }

    // Add team page if needed
    const teamSection = document.createElement('section');
    teamSection.id = 'team';
    teamSection.className = 'section';
    teamSection.innerHTML = `
        <h2><i class="fas fa-users"></i> LifeStream Team</h2>
        <div class="team-members-grid">
            ${teamInfo.members.map(member => `
                <div class="team-member-card">
                    <div class="member-avatar">
                        <i class="fas fa-user-md"></i>
                    </div>
                    <h3 class="member-name">${member}</h3>
                    <p class="member-role">Blood Bank System Developer</p>
                    <p class="member-contact">LifeStream Team Member</p>
                </div>
            `).join('')}
        </div>
        <div style="margin-top: 2rem; text-align: center; color: #7f8c8d;">
            <p><strong>System Version:</strong> ${teamInfo.version}</p>
            <p><strong>Created:</strong> ${teamInfo.created}</p>
            <p><strong>Team:</strong> ${teamInfo.name}</p>
        </div>
    `;

    document.querySelector('.content').appendChild(teamSection);

    // Add team button to sidebar
    const sidebar = document.querySelector('.sidebar nav');
    const teamButton = document.createElement('button');
    teamButton.innerHTML = '<i class="fas fa-users"></i> Our Team';
    teamButton.onclick = () => showSection('team');
    sidebar.insertBefore(teamButton, sidebar.children[sidebar.children.length - 3]);
}

// Initialize Blood Types Display
function initializeBloodTypes() {
    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
    const grid = document.querySelector('.blood-types-grid');

    if (grid) {
        grid.innerHTML = bloodTypes.map(type => `
            <div class="blood-type-card" data-type="${type}" 
                 style="background: ${getBloodTypeColor(type)}"
                 onclick="showBloodTypeInfo('${type}')">
                <div class="type">${type}</div>
                <div class="availability">Available: ${calculateAvailableBlood(type)} ml</div>
            </div>
        `).join('');
    }
}

// Get Blood Type Color
function getBloodTypeColor(type) {
    const colors = {
        'A+': 'linear-gradient(135deg, #d32f2f, #ff5252)',
        'A-': 'linear-gradient(135deg, #f44336, #ff8a80)',
        'B+': 'linear-gradient(135deg, #1976d2, #64b5f6)',
        'B-': 'linear-gradient(135deg, #2196f3, #90caf9)',
        'O+': 'linear-gradient(135deg, #388e3c, #66bb6a)',
        'O-': 'linear-gradient(135deg, #4caf50, #a5d6a7)',
        'AB+': 'linear-gradient(135deg, #7b1fa2, #ba68c8)',
        'AB-': 'linear-gradient(135deg, #9c27b0, #e1bee7)'
    };
    return colors[type] || 'linear-gradient(135deg, #757575, #bdbdbd)';
}

// Initialize Form Validation
function initializeValidation() {
    const forms = ['donorForm', 'recipientForm', 'donationForm'];

    forms.forEach(formId => {
        const form = document.getElementById(formId);
        if (form) {
            form.addEventListener('submit', function (event) {
                if (!validateForm(this.id)) {
                    event.preventDefault();
                    return false;
                }
            });
        }
    });

    // Real-time validation
    setupRealTimeValidation();
}

// Setup Real-time Validation
function setupRealTimeValidation() {
    // National ID validation (14 digits)
    const idInputs = document.querySelectorAll('input[pattern="\\d{14}"]');
    idInputs.forEach(input => {
        input.addEventListener('input', function () {
            const value = this.value.replace(/\D/g, '');
            this.value = value.slice(0, 14);

            if (value.length === 14) {
                this.classList.remove('invalid');
                this.classList.add('valid');
            } else {
                this.classList.remove('valid');
                this.classList.add('invalid');
            }
        });
    });

    // Phone validation (11 digits starting with 01)
    const phoneInputs = document.querySelectorAll('input[pattern="01[0-9]{9}"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function () {
            const value = this.value.replace(/\D/g, '');
            this.value = value.slice(0, 11);

            if (value.length === 11 && value.startsWith('01')) {
                this.classList.remove('invalid');
                this.classList.add('valid');
            } else {
                this.classList.remove('valid');
                this.classList.add('invalid');
            }
        });
    });

    // Email validation
    const emailInputs = document.querySelectorAll('input[type="email"]');
    emailInputs.forEach(input => {
        input.addEventListener('input', function () {
            const email = this.value;
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (emailRegex.test(email)) {
                this.classList.remove('invalid');
                this.classList.add('valid');
            } else {
                this.classList.remove('valid');
                this.classList.add('invalid');
            }
        });
    });

    // Name validation (at least two words)
    const nameInputs = document.querySelectorAll('input[pattern="[A-Za-z]+\\s+[A-Za-z]+"]');
    nameInputs.forEach(input => {
        input.addEventListener('input', function () {
            const names = this.value.trim().split(/\s+/);

            if (names.length >= 2 && names.every(name => /^[A-Za-z]+$/.test(name))) {
                this.classList.remove('invalid');
                this.classList.add('valid');
            } else {
                this.classList.remove('valid');
                this.classList.add('invalid');
            }
        });
    });
}

// Validate Form
function validateForm(formId) {
    const form = document.getElementById(formId);
    const inputs = form.querySelectorAll('input[required], select[required]');
    let isValid = true;

    // Clear previous errors
    form.querySelectorAll('.error-message').forEach(el => el.textContent = '');

    for (let input of inputs) {
        if (!input.value.trim()) {
            showError(input, 'This field is required');
            isValid = false;
            continue;
        }

        if (input.pattern) {
            const regex = new RegExp(input.pattern);
            if (!regex.test(input.value)) {
                showError(input, input.title || 'Invalid format');
                isValid = false;
            }
        }

        // Special validation for ID uniqueness
        if (input.id === 'donorId' || input.id === 'recipientId') {
            if (isIDExists(input.value)) {
                showError(input, 'ID already exists in the system');
                isValid = false;
            }
        }
    }

    return isValid;
}

// Show Error Message
function showError(input, message) {
    let errorElement = input.parentElement.querySelector('.error-message');
    if (!errorElement) {
        errorElement = document.createElement('span');
        errorElement.className = 'error-message';
        input.parentElement.appendChild(errorElement);
    }
    errorElement.textContent = message;
    input.classList.add('invalid');
    input.focus();
}

// Show Toast Notification
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' :
            type === 'error' ? 'exclamation-circle' :
                type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Check if ID Exists
function isIDExists(id) {
    return donors.some(donor => donor.id === id) ||
        recipients.some(recipient => recipient.id === id);
}

// Add Disease Field
function addDiseaseField() {
    const container = document.getElementById('diseasesContainer');
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'disease-input';
    input.placeholder = 'Enter disease (leave empty to skip)';
    container.appendChild(input);
}

// Add Donor
function addDonor(event) {
    event.preventDefault();

    if (!validateForm('donorForm')) {
        return false;
    }

    const donor = {
        n: document.getElementById('donorName').value.trim(),
        id: document.getElementById('donorId').value.trim(),
        g: document.getElementById('donorGender').value,
        a: document.getElementById('donorAddress').value.trim(),
        e: document.getElementById('donorEmail').value.trim(),
        m: document.getElementById('donorMobile').value.trim(),
        b: document.getElementById('donorBlood').value,
        ds: Array.from(document.querySelectorAll('.disease-input'))
            .map(input => input.value.trim())
            .filter(disease => disease),
        dc: 0,
        ld: "Never",
        rd: getCurrentDate(),
        ia: true
    };

    donors.push(donor);

    // Clear form
    document.getElementById('donorForm').reset();
    document.getElementById('diseasesContainer').innerHTML =
        '<input type="text" class="disease-input" placeholder="Enter disease">';

    showToast('Donor added successfully!', 'success');
    updateDashboard();
    showSection('dashboard');

    return false;
}

// Add Recipient
function addRecipient(event) {
    event.preventDefault();

    if (!validateForm('recipientForm')) {
        return false;
    }

    const recipient = {
        n: document.getElementById('recipientName').value.trim(),
        id: document.getElementById('recipientId').value.trim(),
        g: document.getElementById('recipientGender').value,
        a: document.getElementById('recipientAddress').value.trim(),
        e: document.getElementById('recipientEmail').value.trim(),
        m: document.getElementById('recipientMobile').value.trim(),
        b: document.getElementById('recipientBlood').value,
        h: document.getElementById('recipientHospital').value.trim(),
        un: parseInt(document.getElementById('recipientUnits').value),
        iu: document.getElementById('recipientUrgent').checked,
        rqd: getCurrentDate()
    };

    // Check blood availability
    const available = calculateAvailableBlood(recipient.b);
    const needed = recipient.un * 450;

    if (needed > available) {
        const availableUnits = Math.floor(available / 450);
        document.getElementById('warningDetails').textContent =
            `You need ${recipient.un} units (${needed} ml). Available: ${availableUnits} units (${available} ml).`;
        document.getElementById('bloodWarning').style.display = 'flex';

        // Ask for confirmation
        if (!confirm(`Warning: Only ${availableUnits} units available. Continue anyway?`)) {
            return false;
        }
    } else {
        document.getElementById('bloodWarning').style.display = 'none';
    }

    recipients.push(recipient);
    document.getElementById('recipientForm').reset();

    showToast('Recipient added successfully!', 'success');
    updateDashboard();
    showSection('dashboard');

    return false;
}

// Record Donation
function recordDonation(event) {
    event.preventDefault();

    if (!validateForm('donationForm')) {
        return false;
    }

    const donorId = document.getElementById('donorIdDonation').value.trim();
    const donor = donors.find(d => d.id === donorId);

    if (!donor) {
        showToast('Donor not found!', 'error');
        return false;
    }

    if (!canDonate(donor)) {
        showToast('This donor cannot donate!', 'error');
        return false;
    }

    const donation = {
        dn: donor.n,
        did: donor.id,
        bt: donor.b,
        addr: donor.a,
        dt: getCurrentDate(),
        tm: getCurrentTime(),
        am: parseInt(document.getElementById('donationAmount').value),
        stf: document.getElementById('donationStaff').value.trim()
    };

    donations.push(donation);
    donor.dc++;
    donor.ld = donation.dt;

    document.getElementById('donationForm').reset();
    document.getElementById('donorInfo').style.display = 'none';

    showToast('Donation recorded successfully!', 'success');
    updateDashboard();

    return false;
}

// Search Donor by ID
function searchDonorById() {
    const donorId = document.getElementById('donorIdDonation').value.trim();
    const donor = donors.find(d => d.id === donorId);

    const infoDiv = document.getElementById('donorInfo');

    if (donor) {
        document.getElementById('donorNameInfo').textContent = donor.n;
        document.getElementById('donorBloodInfo').textContent = donor.b;
        document.getElementById('donorAddressInfo').textContent = donor.a;
        document.getElementById('donorLastDonation').textContent = donor.ld;
        document.getElementById('donorCount').textContent = donor.dc;
        document.getElementById('donorStatus').textContent = donor.ia ? 'Active' : 'Inactive';

        // Check if can donate
        if (!canDonate(donor)) {
            showToast('This donor cannot donate!', 'warning');
        }

        infoDiv.style.display = 'block';
    } else {
        infoDiv.style.display = 'none';
        showToast('Donor not found!', 'error');
    }
}

// Check if donor can donate
function canDonate(donor) {
    return donor.ia && donor.ds.length === 0;
}

// Calculate Available Blood
function calculateAvailableBlood(bloodType) {
    let donated = donations
        .filter(d => d.bt === bloodType)
        .reduce((sum, d) => sum + d.am, 0);

    let used = recipients
        .filter(r => r.b === bloodType)
        .reduce((sum, r) => sum + (r.un * 450), 0);

    let available = donated - used;
    return available > 0 ? available : 0;
}

// Update Dashboard
function updateDashboard() {
    // Update counts
    document.getElementById('donorsCount').textContent = donors.length;
    document.getElementById('recipientsCount').textContent = recipients.length;
    document.getElementById('donationsCount').textContent = donations.length;

    // Calculate total blood collected
    const totalBlood = donations.reduce((sum, d) => sum + d.am, 0);
    document.getElementById('bloodCollected').textContent = `${totalBlood} ml`;

    // Update blood types availability
    updateBloodTypesDisplay();

    // Update donors table if on view donors page
    if (document.getElementById('viewDonors').classList.contains('active')) {
        displayDonors();
    }

    // Update recipients table if on view recipients page
    if (document.getElementById('viewRecipients').classList.contains('active')) {
        displayRecipients();
    }

    // Update donations table if on view donations page
    if (document.getElementById('viewDonations').classList.contains('active')) {
        displayDonations();
    }

    // Update inventory if on inventory page
    if (document.getElementById('inventory').classList.contains('active')) {
        displayInventory();
    }
}

// Update Blood Types Display
function updateBloodTypesDisplay() {
    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

    bloodTypes.forEach(type => {
        const available = calculateAvailableBlood(type);
        const elements = document.querySelectorAll(`[data-type="${type}"] .availability`);

        elements.forEach(el => {
            if (el) {
                el.textContent = `Available: ${available} ml`;
            }
        });
    });
}

// Display Donors Table
function displayDonors() {
    const tbody = document.getElementById('donorsTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    let maleCount = 0;
    let femaleCount = 0;
    let activeCount = 0;

    donors.forEach((donor, index) => {
        const tr = document.createElement('tr');

        // Shorten long text
        const name = donor.n.length > 20 ? donor.n.substring(0, 18) + '..' : donor.n;
        const email = donor.e.length > 25 ? donor.e.substring(0, 23) + '..' : donor.e;
        const address = donor.a.length > 20 ? donor.a.substring(0, 18) + '..' : donor.a;

        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${name}</td>
            <td>${donor.id}</td>
            <td>${donor.g === 'M' ? 'Male' : 'Female'}</td>
            <td><span class="blood-type-small" style="display: inline-block;">${donor.b}</span></td>
            <td>${email}</td>
            <td>${donor.m}</td>
            <td>${address}</td>
            <td>${donor.dc}</td>
            <td><span class="status-${donor.ia ? 'active' : 'inactive'}">${donor.ia ? 'Active' : 'Inactive'}</span></td>
        `;

        tbody.appendChild(tr);

        // Update counts
        if (donor.g === 'M') maleCount++;
        else femaleCount++;

        if (donor.ia) activeCount++;
    });

    // Update statistics
    document.getElementById('totalDonorsStat').textContent = donors.length;
    document.getElementById('maleDonors').textContent = maleCount;
    document.getElementById('femaleDonors').textContent = femaleCount;
    document.getElementById('activeDonors').textContent = activeCount;
}

// Filter Donors
function filterDonors() {
    const searchTerm = document.getElementById('searchDonors').value.toLowerCase();
    const bloodFilter = document.getElementById('filterBloodType').value;
    const genderFilter = document.getElementById('filterGender').value;

    const tbody = document.getElementById('donorsTableBody');
    tbody.innerHTML = '';

    let filteredCount = 0;
    let maleCount = 0;
    let femaleCount = 0;
    let activeCount = 0;

    donors.forEach((donor, index) => {
        // Apply filters
        if (searchTerm && !donor.n.toLowerCase().includes(searchTerm) &&
            !donor.id.includes(searchTerm) &&
            !donor.e.toLowerCase().includes(searchTerm)) {
            return;
        }

        if (bloodFilter && donor.b !== bloodFilter) return;
        if (genderFilter && donor.g !== genderFilter) return;

        // Create table row
        const name = donor.n.length > 20 ? donor.n.substring(0, 18) + '..' : donor.n;
        const email = donor.e.length > 25 ? donor.e.substring(0, 23) + '..' : donor.e;
        const address = donor.a.length > 20 ? donor.a.substring(0, 18) + '..' : donor.a;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${filteredCount + 1}</td>
            <td>${name}</td>
            <td>${donor.id}</td>
            <td>${donor.g === 'M' ? 'Male' : 'Female'}</td>
            <td><span class="blood-type-small" style="display: inline-block;">${donor.b}</span></td>
            <td>${email}</td>
            <td>${donor.m}</td>
            <td>${address}</td>
            <td>${donor.dc}</td>
            <td><span class="status-${donor.ia ? 'active' : 'inactive'}">${donor.ia ? 'Active' : 'Inactive'}</span></td>
        `;

        tbody.appendChild(tr);

        filteredCount++;
        if (donor.g === 'M') maleCount++;
        else femaleCount++;
        if (donor.ia) activeCount++;
    });

    // Update statistics
    document.getElementById('totalDonorsStat').textContent = filteredCount;
    document.getElementById('maleDonors').textContent = maleCount;
    document.getElementById('femaleDonors').textContent = femaleCount;
    document.getElementById('activeDonors').textContent = activeCount;
}

// Display Recipients
function displayRecipients() {
    const tbody = document.querySelector('#viewRecipients tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    let urgentCount = 0;
    let totalUnits = 0;

    recipients.forEach((recipient, index) => {
        const tr = document.createElement('tr');

        const name = recipient.n.length > 20 ? recipient.n.substring(0, 18) + '..' : recipient.n;
        const hospital = recipient.h.length > 20 ? recipient.h.substring(0, 18) + '..' : recipient.h;
        const address = recipient.a.length > 20 ? recipient.a.substring(0, 18) + '..' : recipient.a;

        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${name}</td>
            <td>${recipient.g === 'M' ? 'Male' : 'Female'}</td>
            <td><span class="blood-type-small" style="display: inline-block;">${recipient.b}</span></td>
            <td>${hospital}</td>
            <td>${address}</td>
            <td>${recipient.un}</td>
            <td><span class="status-${recipient.iu ? 'urgent' : 'active'}">${recipient.iu ? 'URGENT' : 'Normal'}</span></td>
        `;

        tbody.appendChild(tr);

        if (recipient.iu) urgentCount++;
        totalUnits += recipient.un;
    });

    // Update statistics
    const statsBar = document.querySelector('#viewRecipients .stats-bar');
    if (statsBar) {
        statsBar.innerHTML = `
            <div class="stat"><strong>Total Recipients:</strong> ${recipients.length}</div>
            <div class="stat"><strong>Urgent Cases:</strong> ${urgentCount}</div>
            <div class="stat"><strong>Total Units Needed:</strong> ${totalUnits}</div>
        `;
    }
}

// Filter Recipients
function filterRecipients() {
    const searchTerm = document.getElementById('searchRecipients').value.toLowerCase();
    const bloodFilter = document.getElementById('filterRecipientBlood').value;

    const tbody = document.querySelector('#viewRecipients tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    let filteredCount = 0;
    let urgentCount = 0;
    let totalUnits = 0;

    recipients.forEach((recipient, index) => {
        if (searchTerm && !recipient.n.toLowerCase().includes(searchTerm) &&
            !recipient.h.toLowerCase().includes(searchTerm)) {
            return;
        }

        if (bloodFilter && recipient.b !== bloodFilter) return;

        const name = recipient.n.length > 20 ? recipient.n.substring(0, 18) + '..' : recipient.n;
        const hospital = recipient.h.length > 20 ? recipient.h.substring(0, 18) + '..' : recipient.h;
        const address = recipient.a.length > 20 ? recipient.a.substring(0, 18) + '..' : recipient.a;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${filteredCount + 1}</td>
            <td>${name}</td>
            <td>${recipient.g === 'M' ? 'Male' : 'Female'}</td>
            <td><span class="blood-type-small" style="display: inline-block;">${recipient.b}</span></td>
            <td>${hospital}</td>
            <td>${address}</td>
            <td>${recipient.un}</td>
            <td><span class="status-${recipient.iu ? 'urgent' : 'active'}">${recipient.iu ? 'URGENT' : 'Normal'}</span></td>
        `;

        tbody.appendChild(tr);

        filteredCount++;
        if (recipient.iu) urgentCount++;
        totalUnits += recipient.un;
    });

    // Update statistics
    const statsBar = document.querySelector('#viewRecipients .stats-bar');
    if (statsBar) {
        statsBar.innerHTML = `
            <div class="stat"><strong>Total Recipients:</strong> ${filteredCount}</div>
            <div class="stat"><strong>Urgent Cases:</strong> ${urgentCount}</div>
            <div class="stat"><strong>Total Units Needed:</strong> ${totalUnits}</div>
        `;
    }
}

// Display Donations
function displayDonations() {
    const tbody = document.querySelector('#viewDonations tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    let totalAmount = 0;
    const donorSet = new Set();

    donations.forEach((donation, index) => {
        const tr = document.createElement('tr');

        const name = donation.dn.length > 20 ? donation.dn.substring(0, 18) + '..' : donation.dn;
        const address = donation.addr.length > 20 ? donation.addr.substring(0, 18) + '..' : donation.addr;

        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${name}</td>
            <td><span class="blood-type-small" style="display: inline-block;">${donation.bt}</span></td>
            <td>${donation.dt}</td>
            <td>${donation.tm}</td>
            <td>${donation.am} ml</td>
            <td>${address}</td>
        `;

        tbody.appendChild(tr);

        totalAmount += donation.am;
        donorSet.add(donation.did);
    });

    // Update statistics
    const statsDiv = document.querySelector('#viewDonations .stats-bar');
    if (statsDiv) {
        const units = Math.floor(totalAmount / 450);
        statsDiv.innerHTML = `
            <div class="stat"><strong>Total Donations:</strong> ${donations.length}</div>
            <div class="stat"><strong>Unique Donors:</strong> ${donorSet.size}</div>
            <div class="stat"><strong>Total Collected:</strong> ${totalAmount} ml</div>
            <div class="stat"><strong>Total Units:</strong> ${units}</div>
        `;
    }
}

// Display Blood Inventory
function displayInventory() {
    const container = document.querySelector('.inventory-grid');
    if (!container) return;

    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

    container.innerHTML = bloodTypes.map(type => {
        const donated = donations
            .filter(d => d.bt === type)
            .reduce((sum, d) => sum + d.am, 0);

        const needed = recipients
            .filter(r => r.b === type)
            .reduce((sum, r) => sum + (r.un * 450), 0);

        const available = donated - needed > 0 ? donated - needed : 0;
        const units = Math.floor(available / 450);

        let status, statusClass;
        if (available === 0) {
            status = 'EMPTY';
            statusClass = 'status-empty';
        } else if (units < 2) {
            status = 'CRITICAL';
            statusClass = 'status-critical';
        } else if (units < 5) {
            status = 'LOW';
            statusClass = 'status-low';
        } else if (units < 10) {
            status = 'OK';
            statusClass = 'status-ok';
        } else {
            status = 'GOOD';
            statusClass = 'status-good';
        }

        return `
            <div class="inventory-card" style="border-top-color: ${getBloodTypeColor(type).split(',')[0].replace('linear-gradient(135deg, ', '').trim()}">
                <h3>${type}</h3>
                <div class="amount">${available} ml</div>
                <div class="units">${units} units available</div>
                <div class="${statusClass} status-badge">${status}</div>
                <div style="margin-top: 1rem; font-size: 0.9rem; color: #7f8c8d;">
                    <div>Donated: ${donated} ml</div>
                    <div>Needed: ${needed} ml</div>
                </div>
            </div>
        `;
    }).join('');
}

// Check Blood Compatibility
function checkBloodCompatibility() {
    const donorType = document.getElementById('compatibilityDonor').value;
    const recipientType = document.getElementById('compatibilityRecipient').value;

    if (!donorType || !recipientType) {
        showToast('Please select both blood types', 'warning');
        return;
    }

    const result = canReceiveBlood(donorType, recipientType);
    const resultDiv = document.getElementById('compatibilityResult');

    if (result.compatible) {
        resultDiv.innerHTML = `
            <div class="result-icon success">
                <i class="fas fa-check-circle"></i>
            </div>
            <div class="result-text">
                <h3>Compatible!</h3>
                <p>${donorType} can donate to ${recipientType}</p>
                <p style="color: #27ae60; font-weight: 600;">${result.reason}</p>
            </div>
        `;
    } else {
        resultDiv.innerHTML = `
            <div class="result-icon error">
                <i class="fas fa-times-circle"></i>
            </div>
            <div class="result-text">
                <h3>Not Compatible!</h3>
                <p>${donorType} cannot donate to ${recipientType}</p>
                <p style="color: #e74c3c; font-weight: 600;">${result.reason}</p>
            </div>
        `;
    }
}

// Blood Compatibility Logic
function canReceiveBlood(donor, recipient) {
    let reason = '';
    let compatible = false;

    if (donor === recipient) {
        reason = 'Perfect match!';
        compatible = true;
    } else if (recipient === 'O-') {
        if (donor === 'O-') {
            reason = 'O- can only receive from O-';
            compatible = true;
        } else {
            reason = 'O- can only receive from O-';
            compatible = false;
        }
    } else if (recipient === 'O+') {
        if (donor === 'O+' || donor === 'O-') {
            reason = 'O+ can receive from O+ and O-';
            compatible = true;
        } else {
            reason = 'O+ can only receive from O+ and O-';
            compatible = false;
        }
    } else if (recipient === 'A-') {
        if (donor === 'A-' || donor === 'O-') {
            reason = 'A- can receive from A- and O-';
            compatible = true;
        } else {
            reason = 'A- can only receive from A- and O-';
            compatible = false;
        }
    } else if (recipient === 'A+') {
        if (donor === 'A+' || donor === 'A-' || donor === 'O+' || donor === 'O-') {
            reason = 'A+ can receive from A+, A-, O+, and O-';
            compatible = true;
        } else {
            reason = 'A+ can only receive from A+, A-, O+, and O-';
            compatible = false;
        }
    } else if (recipient === 'B-') {
        if (donor === 'B-' || donor === 'O-') {
            reason = 'B- can receive from B- and O-';
            compatible = true;
        } else {
            reason = 'B- can only receive from B- and O-';
            compatible = false;
        }
    } else if (recipient === 'B+') {
        if (donor === 'B+' || donor === 'B-' || donor === 'O+' || donor === 'O-') {
            reason = 'B+ can receive from B+, B-, O+, and O-';
            compatible = true;
        } else {
            reason = 'B+ can only receive from B+, B-, O+, and O-';
            compatible = false;
        }
    } else if (recipient === 'AB-') {
        if (donor === 'AB-' || donor === 'A-' || donor === 'B-' || donor === 'O-') {
            reason = 'AB- can receive from all negative types';
            compatible = true;
        } else {
            reason = 'AB- can only receive from negative types';
            compatible = false;
        }
    } else if (recipient === 'AB+') {
        reason = 'AB+ can receive from all blood types (universal recipient)';
        compatible = true;
    } else {
        reason = 'Unknown blood type combination';
        compatible = false;
    }

    return { compatible, reason };
}

// Match Donors with Recipients
function matchDonorsRecipients() {
    const container = document.querySelector('.matching-results');
    if (!container) return;

    if (recipients.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #7f8c8d;">No recipients found.</p>';
        return;
    }

    container.innerHTML = '';

    recipients.forEach(recipient => {
        const matchingDiv = document.createElement('div');
        matchingDiv.className = `matching-item ${recipient.iu ? 'urgent' : ''}`;

        const available = calculateAvailableBlood(recipient.b);
        const needed = recipient.un * 450;

        let warningHTML = '';
        if (needed > available) {
            const availableUnits = Math.floor(available / 450);
            warningHTML = `
                <div class="warning-box">
                    <i class="fas fa-exclamation-triangle"></i>
                    <div>
                        <strong>Warning: Only ${availableUnits} units available!</strong>
                        <p>Needed: ${recipient.un} units (${needed} ml), Available: ${availableUnits} units (${available} ml)</p>
                    </div>
                </div>
            `;
        }

        // Find compatible donors
        const compatibleDonors = donors.filter(donor => {
            const result = canReceiveBlood(donor.b, recipient.b);
            return result.compatible && donor.ia && donor.ds.length === 0;
        });

        let donorsHTML = '';
        if (compatibleDonors.length > 0) {
            donorsHTML = '<div style="margin-top: 1rem;"><strong>Compatible Donors:</strong>';
            compatibleDonors.forEach(donor => {
                donorsHTML += `
                    <div class="donor-match">
                        <span>${donor.n}</span>
                        <span style="margin-left: auto;">Blood: ${donor.b}</span>
                        <span>Last Donation: ${donor.ld}</span>
                    </div>
                `;
            });
            donorsHTML += '</div>';
        } else {
            donorsHTML = '<p style="color: #e74c3c; margin-top: 1rem;">No compatible donors found.</p>';
        }

        matchingDiv.innerHTML = `
            <h3>${recipient.n} ${recipient.iu ? '<span class="status-urgent" style="font-size: 0.9rem;">URGENT</span>' : ''}</h3>
            <p><strong>Needs:</strong> ${recipient.b} - ${recipient.un} units (${needed} ml)</p>
            <p><strong>Hospital:</strong> ${recipient.h}</p>
            <p><strong>Address:</strong> ${recipient.a}</p>
            ${warningHTML}
            ${donorsHTML}
            <p style="margin-top: 1rem; color: #7f8c8d;">Total compatible donors: ${compatibleDonors.length}</p>
        `;

        container.appendChild(matchingDiv);
    });
}

// Search Data
function searchData(type) {
    const searchTerm = document.getElementById(`search${type}`).value.toLowerCase();
    const resultsDiv = document.getElementById(`${type}Results`);

    if (!searchTerm) {
        resultsDiv.innerHTML = '<p style="text-align: center; color: #7f8c8d;">Enter a search term.</p>';
        return;
    }

    let results = [];

    if (type === 'Donor') {
        results = donors.filter(donor =>
            donor.n.toLowerCase().includes(searchTerm) ||
            donor.id.includes(searchTerm) ||
            donor.e.toLowerCase().includes(searchTerm) ||
            donor.a.toLowerCase().includes(searchTerm)
        );
    } else if (type === 'Recipient') {
        results = recipients.filter(recipient =>
            recipient.n.toLowerCase().includes(searchTerm) ||
            recipient.id.includes(searchTerm) ||
            recipient.h.toLowerCase().includes(searchTerm) ||
            recipient.a.toLowerCase().includes(searchTerm)
        );
    }

    if (results.length === 0) {
        resultsDiv.innerHTML = '<p style="text-align: center; color: #7f8c8d;">No results found.</p>';
        return;
    }

    resultsDiv.innerHTML = results.map(item => `
        <div class="search-result-item">
            <h4>${item.n}</h4>
            <p><strong>ID:</strong> ${item.id}</p>
            ${type === 'Donor' ? `
                <p><strong>Blood Type:</strong> ${item.b}</p>
                <p><strong>Donations:</strong> ${item.dc}</p>
                <p><strong>Status:</strong> ${item.ia ? 'Active' : 'Inactive'}</p>
            ` : `
                <p><strong>Hospital:</strong> ${item.h}</p>
                <p><strong>Blood Needed:</strong> ${item.b} (${item.un} units)</p>
                <p><strong>Urgent:</strong> ${item.iu ? 'Yes' : 'No'}</p>
            `}
            <p><strong>Contact:</strong> ${item.m} | ${item.e}</p>
        </div>
    `).join('');
}

// Edit/Delete Donor
function editDeleteDonor(action) {
    const donorId = document.getElementById('editDonorId').value.trim();
    const donor = donors.find(d => d.id === donorId);

    if (!donor) {
        showToast('Donor not found!', 'error');
        return;
    }

    if (action === 'edit') {
        // Populate edit form
        document.getElementById('editDonorName').value = donor.n;
        document.getElementById('editDonorGender').value = donor.g;
        document.getElementById('editDonorAddress').value = donor.a;
        document.getElementById('editDonorEmail').value = donor.e;
        document.getElementById('editDonorMobile').value = donor.m;
        document.getElementById('editDonorBlood').value = donor.b;
        document.getElementById('editDonorStatus').checked = donor.ia;

        // Show edit form
        document.getElementById('editDonorForm').style.display = 'block';
        document.getElementById('deleteConfirmation').style.display = 'none';

    } else if (action === 'delete') {
        document.getElementById('deleteDonorName').textContent = donor.n;
        document.getElementById('deleteConfirmation').style.display = 'block';
        document.getElementById('editDonorForm').style.display = 'none';
    }
}

// Save Edited Donor
function saveEditedDonor() {
    const donorId = document.getElementById('editDonorId').value.trim();
    const donorIndex = donors.findIndex(d => d.id === donorId);

    if (donorIndex === -1) {
        showToast('Donor not found!', 'error');
        return;
    }

    donors[donorIndex] = {
        ...donors[donorIndex],
        n: document.getElementById('editDonorName').value.trim(),
        g: document.getElementById('editDonorGender').value,
        a: document.getElementById('editDonorAddress').value.trim(),
        e: document.getElementById('editDonorEmail').value.trim(),
        m: document.getElementById('editDonorMobile').value.trim(),
        b: document.getElementById('editDonorBlood').value,
        ia: document.getElementById('editDonorStatus').checked
    };

    document.getElementById('editDonorForm').style.display = 'none';
    document.getElementById('editDonorId').value = '';

    showToast('Donor updated successfully!', 'success');
    updateDashboard();
}

// Confirm Delete Donor
function confirmDeleteDonor() {
    const donorId = document.getElementById('editDonorId').value.trim();
    const donorIndex = donors.findIndex(d => d.id === donorId);

    if (donorIndex === -1) {
        showToast('Donor not found!', 'error');
        return;
    }

    donors.splice(donorIndex, 1);

    // Also remove donations from this donor
    donations = donations.filter(d => d.did !== donorId);

    document.getElementById('deleteConfirmation').style.display = 'none';
    document.getElementById('editDonorId').value = '';

    showToast('Donor deleted successfully!', 'success');
    updateDashboard();
}

// Update Data
function updateData(type) {
    const id = document.getElementById(`update${type}Id`).value.trim();
    let item;

    if (type === 'Donor') {
        item = donors.find(d => d.id === id);
    } else if (type === 'Recipient') {
        item = recipients.find(r => r.id === id);
    }

    if (!item) {
        showToast(`${type} not found!`, 'error');
        return;
    }

    // Show update form with current values
    const formDiv = document.getElementById(`update${type}Form`);
    formDiv.innerHTML = `
        <h3>Update ${type}: ${item.n}</h3>
        <div class="form-grid">
            <div class="form-group">
                <label for="updateName">Name</label>
                <input type="text" id="updateName" value="${item.n}">
            </div>
            <div class="form-group">
                <label for="updateGender">Gender</label>
                <select id="updateGender">
                    <option value="M" ${item.g === 'M' ? 'selected' : ''}>Male</option>
                    <option value="F" ${item.g === 'F' ? 'selected' : ''}>Female</option>
                </select>
            </div>
            <div class="form-group">
                <label for="updateAddress">Address</label>
                <input type="text" id="updateAddress" value="${item.a}">
            </div>
            <div class="form-group">
                <label for="updateEmail">Email</label>
                <input type="email" id="updateEmail" value="${item.e}">
            </div>
            <div class="form-group">
                <label for="updateMobile">Mobile</label>
                <input type="tel" id="updateMobile" value="${item.m}" pattern="01[0-9]{9}">
            </div>
            <div class="form-group">
                <label for="updateBlood">Blood Type</label>
                <select id="updateBlood">
                    <option value="A+" ${item.b === 'A+' ? 'selected' : ''}>A+</option>
                    <option value="A-" ${item.b === 'A-' ? 'selected' : ''}>A-</option>
                    <option value="B+" ${item.b === 'B+' ? 'selected' : ''}>B+</option>
                    <option value="B-" ${item.b === 'B-' ? 'selected' : ''}>B-</option>
                    <option value="AB+" ${item.b === 'AB+' ? 'selected' : ''}>AB+</option>
                    <option value="AB-" ${item.b === 'AB-' ? 'selected' : ''}>AB-</option>
                    <option value="O+" ${item.b === 'O+' ? 'selected' : ''}>O+</option>
                    <option value="O-" ${item.b === 'O-' ? 'selected' : ''}>O-</option>
                </select>
            </div>
            ${type === 'Donor' ? `
                <div class="form-group">
                    <label for="updateStatus">Active Status</label>
                    <div class="checkbox-group">
                        <input type="checkbox" id="updateStatus" ${item.ia ? 'checked' : ''}>
                        <label for="updateStatus">Active</label>
                    </div>
                </div>
            ` : `
                <div class="form-group">
                    <label for="updateHospital">Hospital</label>
                    <input type="text" id="updateHospital" value="${item.h}">
                </div>
                <div class="form-group">
                    <label for="updateUnits">Units Needed</label>
                    <input type="number" id="updateUnits" value="${item.un}" min="1">
                </div>
                <div class="form-group">
                    <label for="updateUrgent">Urgent</label>
                    <div class="checkbox-group">
                        <input type="checkbox" id="updateUrgent" ${item.iu ? 'checked' : ''}>
                        <label for="updateUrgent">Urgent Case</label>
                    </div>
                </div>
            `}
        </div>
        <div class="form-buttons">
            <button type="button" class="submit-btn" onclick="saveUpdated${type}('${id}')">
                <i class="fas fa-save"></i> Save Changes
            </button>
            <button type="button" class="reset-btn" onclick="document.getElementById('update${type}Form').style.display = 'none'">
                Cancel
            </button>
        </div>
    `;

    formDiv.style.display = 'block';
}

// Save Updated Donor
function saveUpdatedDonor(id) {
    const donorIndex = donors.findIndex(d => d.id === id);

    if (donorIndex === -1) {
        showToast('Donor not found!', 'error');
        return;
    }

    donors[donorIndex] = {
        ...donors[donorIndex],
        n: document.getElementById('updateName').value.trim(),
        g: document.getElementById('updateGender').value,
        a: document.getElementById('updateAddress').value.trim(),
        e: document.getElementById('updateEmail').value.trim(),
        m: document.getElementById('updateMobile').value.trim(),
        b: document.getElementById('updateBlood').value,
        ia: document.getElementById('updateStatus').checked
    };

    document.getElementById('updateDonorForm').style.display = 'none';
    document.getElementById('updateDonorId').value = '';

    showToast('Donor updated successfully!', 'success');
    updateDashboard();
}

// Save Updated Recipient
function saveUpdatedRecipient(id) {
    const recipientIndex = recipients.findIndex(r => r.id === id);

    if (recipientIndex === -1) {
        showToast('Recipient not found!', 'error');
        return;
    }

    recipients[recipientIndex] = {
        ...recipients[recipientIndex],
        n: document.getElementById('updateName').value.trim(),
        g: document.getElementById('updateGender').value,
        a: document.getElementById('updateAddress').value.trim(),
        e: document.getElementById('updateEmail').value.trim(),
        m: document.getElementById('updateMobile').value.trim(),
        b: document.getElementById('updateBlood').value,
        h: document.getElementById('updateHospital').value.trim(),
        un: parseInt(document.getElementById('updateUnits').value),
        iu: document.getElementById('updateUrgent').checked
    };

    document.getElementById('updateRecipientForm').style.display = 'none';
    document.getElementById('updateRecipientId').value = '';

    showToast('Recipient updated successfully!', 'success');
    updateDashboard();
}

// Save All Data
function saveAllData() {
    const data = {
        donors,
        recipients,
        donations,
        teamInfo,
        savedAt: new Date().toISOString()
    };

    localStorage.setItem('bloodBankData', JSON.stringify(data));
    showToast('All data saved successfully!', 'success');
}

// Load All Data
function loadAllData() {
    const savedData = localStorage.getItem('bloodBankData');

    if (savedData) {
        try {
            const data = JSON.parse(savedData);
            donors = data.donors || [];
            recipients = data.recipients || [];
            donations = data.donations || [];

            if (data.teamInfo) {
                Object.assign(teamInfo, data.teamInfo);
            }

            showToast('Data loaded successfully!', 'success');
        } catch (error) {
            showToast('Error loading saved data', 'error');
        }
    } else {
        // Load sample data for demonstration
        loadSampleData();
    }
}

// Load Sample Data
function loadSampleData() {
    donors = [


    ];

    recipients = [

    ];

    donations = [

    ];

    showToast('Sample data loaded for demonstration', 'info');
}

// Clear All Data
function clearAllData() {
    if (confirm('Are you sure you want to clear ALL data? This cannot be undone.')) {
        donors = [];
        recipients = [];
        donations = [];
        localStorage.removeItem('bloodBankData');

        showToast('All data cleared!', 'success');
        updateDashboard();
    }
}

// Get Current Date
function getCurrentDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Get Current Time
function getCurrentTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
}

// Show Section
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Remove active class from all buttons
    document.querySelectorAll('.sidebar button').forEach(button => {
        button.classList.remove('active');
    });

    // Show selected section
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');

        // Add active class to corresponding button
        const button = document.querySelector(`.sidebar button[onclick="showSection('${sectionId}')"]`);
        if (button) {
            button.classList.add('active');
        }

        // Update section content if needed
        switch (sectionId) {
            case 'viewDonors':
                displayDonors();
                break;
            case 'viewRecipients':
                displayRecipients();
                break;
            case 'viewDonations':
                displayDonations();
                break;
            case 'inventory':
                displayInventory();
                break;
            case 'matching':
                matchDonorsRecipients();
                break;
        }
    }
}

// Show Blood Type Info
function showBloodTypeInfo(type) {
    const available = calculateAvailableBlood(type);
    const units = Math.floor(available / 450);

    alert(`Blood Type: ${type}\n\n` +
        `Available: ${available} ml (${units} units)\n` +
        `Universal Donor: ${type === 'O-' ? 'Yes' : 'No'}\n` +
        `Universal Recipient: ${type === 'AB+' ? 'Yes' : 'No'}\n\n` +
        `Can donate to:\n${getCompatibleRecipients(type)}\n\n` +
        `Can receive from:\n${getCompatibleDonors(type)}`);
}

// Get Compatible Recipients for a blood type
function getCompatibleRecipients(donorType) {
    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    const compatible = bloodTypes.filter(recipientType => {
        const result = canReceiveBlood(donorType, recipientType);
        return result.compatible;
    });
    return compatible.join(', ');
}

// Get Compatible Donors for a blood type
function getCompatibleDonors(recipientType) {
    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    const compatible = bloodTypes.filter(donorType => {
        const result = canReceiveBlood(donorType, recipientType);
        return result.compatible;
    });
    return compatible.join(', ');
}

// Initialize the application when page loads
window.onload = function () {
    // Add keyboard shortcuts
    document.addEventListener('keydown', function (e) {
        // Ctrl+S to save
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            saveAllData();
        }
        // Ctrl+D for dashboard
        if (e.ctrlKey && e.key === 'd') {
            e.preventDefault();
            showSection('dashboard');
        }
    });

    // Show welcome message
    setTimeout(() => {
        showToast(`Welcome to Blood Bank System v${teamInfo.version} by ${teamInfo.name} Team!`, 'info');
    }, 1000);
};