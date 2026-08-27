// Initialize localStorage
const ADMIN_PASSWORD = 'admin123'; // Change this to your own password
const PAYMENT_NUMBER = '0119344200';

function initializeData() {
    if (!localStorage.getItem('documents')) {
        localStorage.setItem('documents', JSON.stringify([]));
    }
    if (!localStorage.getItem('accessRequests')) {
        localStorage.setItem('accessRequests', JSON.stringify([]));
    }
    if (!localStorage.getItem('reviews')) {
        localStorage.setItem('reviews', JSON.stringify([]));
    }
    if (!localStorage.getItem('approvedUsers')) {
        localStorage.setItem('approvedUsers', JSON.stringify([]));
    }
    if (!localStorage.getItem('isAdminLoggedIn')) {
        localStorage.setItem('isAdminLoggedIn', 'false');
    }
}

// Load Documents
function loadDocuments() {
    const documents = JSON.parse(localStorage.getItem('documents')) || [];
    const documentsGrid = document.getElementById('documentsGrid');
    
    if (!documentsGrid) return;
    
    if (documents.length === 0) {
        documentsGrid.innerHTML = '<p class="no-documents">No documents available yet. Check back later!</p>';
        return;
    }
    
    documentsGrid.innerHTML = documents.map((doc, index) => `
        <div class="document-card">
            <h3>${doc.title}</h3>
            <p class="description">${doc.description}</p>
            <p class="price">${doc.price || 'Price on request'}</p>
            <div class="card-actions">
                <button class="request-btn" onclick="openPaymentModal(${index})">Request Access</button>
                <button class="review-btn" onclick="openReviewModal(${index})">Write Review</button>
            </div>
            <div class="document-reviews" id="docReviews${index}">
                ${loadDocumentReviews(index)}
            </div>
        </div>
    `).join('');
}

// Load Document Reviews
function loadDocumentReviews(docIndex) {
    const reviews = JSON.parse(localStorage.getItem('reviews')) || [];
    const docReviews = reviews.filter(review => review.docIndex === docIndex);
    
    if (docReviews.length === 0) {
        return '<p class="no-reviews">No reviews yet</p>';
    }
    
    return docReviews.slice(-3).map(review => `
        <div class="review-item">
            <div class="stars">${'⭐'.repeat(review.rating)}</div>
            <p><strong>${review.name}:</strong> ${review.text}</p>
        </div>
    `).join('');
}

// Open Payment Modal
function openPaymentModal(docIndex) {
    const documents = JSON.parse(localStorage.getItem('documents')) || [];
    const doc = documents[docIndex];
    
    document.getElementById('docId').value = docIndex;
    document.getElementById('modalDocInfo').innerHTML = `
        <h3>${doc.title}</h3>
        <p>${doc.description}</p>
        <p class="price">${doc.price || 'Price on request'}</p>
    `;
    
    document.getElementById('paymentModal').style.display = 'block';
}

// Open Review Modal
function openReviewModal(docIndex) {
    document.getElementById('reviewDocId').value = docIndex;
    document.getElementById('reviewModal').style.display = 'block';
}

// Close Modals
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('close')) {
        e.target.closest('.modal').style.display = 'none';
    }
});

// Handle Access Request
document.getElementById('accessRequestForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const request = {
        id: Date.now(),
        docIndex: parseInt(document.getElementById('docId').value),
        userName: document.getElementById('userName').value,
        userEmail: document.getElementById('userEmail').value,
        userPhone: document.getElementById('userPhone').value,
        paymentRef: document.getElementById('paymentRef').value,
        status: 'pending',
        requestDate: new Date().toISOString()
    };
    
    const requests = JSON.parse(localStorage.getItem('accessRequests')) || [];
    requests.push(request);
    localStorage.setItem('accessRequests', JSON.stringify(requests));
    
    alert('Your access request has been submitted! Please wait for admin verification.');
    document.getElementById('paymentModal').style.display = 'none';
    this.reset();
});

// Handle Review Submission
document.getElementById('reviewForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const review = {
        id: Date.now(),
        docIndex: parseInt(document.getElementById('reviewDocId').value),
        name: document.getElementById('reviewerName').value,
        rating: parseInt(document.getElementById('reviewRating').value),
        text: document.getElementById('reviewText').value,
        date: new Date().toISOString()
    };
    
    const reviews = JSON.parse(localStorage.getItem('reviews')) || [];
    reviews.push(review);
    localStorage.setItem('reviews', JSON.stringify(reviews));
    
    alert('Thank you for your review!');
    document.getElementById('reviewModal').style.display = 'none';
    this.reset();
    loadDocuments();
});

// Admin Login
document.getElementById('loginForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const password = document.getElementById('adminPassword').value;
    
    if (password === ADMIN_PASSWORD) {
        localStorage.setItem('isAdminLoggedIn', 'true');
        showAdminDashboard();
    } else {
        alert('Invalid password!');
    }
});

// Logout
document.getElementById('logoutBtn')?.addEventListener('click', function() {
    localStorage.setItem('isAdminLoggedIn', 'false');
    showAdminLogin();
});

// Show Admin Dashboard
function showAdminDashboard() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('dashboardSection').style.display = 'block';
    loadAdminData();
}

// Show Admin Login
function showAdminLogin() {
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('dashboardSection').style.display = 'none';
}

// Check Admin Login Status
function checkAdminLogin() {
    const isLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
    if (isLoggedIn) {
        showAdminDashboard();
    } else {
        showAdminLogin();
    }
}

// Show Tab
function showTab(tabName) {
    const tabs = document.querySelectorAll('.tab-content');
    const buttons = document.querySelectorAll('.tab-btn');
    
    tabs.forEach(tab => tab.classList.remove('active'));
    buttons.forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
}

// Handle Document Upload
document.getElementById('uploadForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const fileInput = document.getElementById('docFile');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Please select a file');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const document = {
            id: Date.now(),
            title: document.getElementById('docTitle').value,
            description: document.getElementById('docDescription').value,
            price: document.getElementById('docPrice').value,
            fileName: file.name,
            fileData: e.target.result,
            uploadDate: new Date().toISOString()
        };
        
        const documents = JSON.parse(localStorage.getItem('documents')) || [];
        documents.push(document);
        localStorage.setItem('documents', JSON.stringify(documents));
        
        alert('Document uploaded successfully!');
        this.reset();
        loadAdminData();
    }.bind(this);
    
    reader.readAsDataURL(file);
});

// Load Admin Data
function loadAdminData() {
    loadAdminRequests();
    loadAdminDocuments();
    loadAdminReviews();
}

// Load Admin Requests
function loadAdminRequests() {
    const requests = JSON.parse(localStorage.getItem('accessRequests')) || [];
    const documents = JSON.parse(localStorage.getItem('documents')) || [];
    const requestsList = document.getElementById('requestsList');
    
    if (!requestsList) return;
    
    if (requests.length === 0) {
        requestsList.innerHTML = '<p>No access requests yet.</p>';
        return;
    }
    
    requestsList.innerHTML = requests.map(request => {
        const doc = documents[request.docIndex] || {title: 'Deleted Document'};
        return `
            <div class="request-item">
                <h3>${request.userName} - ${doc.title}</h3>
                <p><strong>Email:</strong> ${request.userEmail}</p>
                <p><strong>Phone:</strong> ${request.userPhone}</p>
                <p><strong>Payment Ref:</strong> ${request.paymentRef}</p>
                <p><strong>Status:</strong> ${request.status}</p>
                <p><strong>Date:</strong> ${new Date(request.requestDate).toLocaleString()}</p>
                ${request.status === 'pending' ? `
                    <div class="request-actions">
                        <button class="approve-btn" onclick="approveRequest(${request.id})">Approve</button>
                        <button class="reject-btn" onclick="rejectRequest(${request.id})">Reject</button>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

// Approve Request
function approveRequest(requestId) {
    const requests = JSON.parse(localStorage.getItem('accessRequests')) || [];
    const approvedUsers = JSON.parse(localStorage.getItem('approvedUsers')) || [];
    
    const requestIndex = requests.findIndex(r => r.id === requestId);
    if (requestIndex !== -1) {
        requests[requestIndex].status = 'approved';
        approvedUsers.push({
            userEmail: requests[requestIndex].userEmail,
            docIndex: requests[requestIndex].docIndex,
            approvedDate: new Date().toISOString()
        });
        
        localStorage.setItem('accessRequests', JSON.stringify(requests));
        localStorage.setItem('approvedUsers', JSON.stringify(approvedUsers));
        
        // Send notification to user (in real implementation, this would be an email)
        alert(`Access granted to ${requests[requestIndex].userName}. They have been notified.`);
        loadAdminRequests();
    }
}

// Reject Request
function rejectRequest(requestId) {
    const requests = JSON.parse(localStorage.getItem('accessRequests')) || [];
    
    const requestIndex = requests.findIndex(r => r.id === requestId);
    if (requestIndex !== -1) {
        requests[requestIndex].status = 'rejected';
        localStorage.setItem('accessRequests', JSON.stringify(requests));
        
        alert('Request has been rejected.');
        loadAdminRequests();
    }
}

// Load Admin Documents
function loadAdminDocuments() {
    const documents = JSON.parse(localStorage.getItem('documents')) || [];
    const adminDocumentsList = document.getElementById('adminDocumentsList');
    
    if (!adminDocumentsList) return;
    
    if (documents.length === 0) {
        adminDocumentsList.innerHTML = '<p>No documents uploaded yet.</p>';
        return;
    }
    
    adminDocumentsList.innerHTML = documents.map((doc, index) => `
        <div class="request-item">
            <h3>${doc.title}</h3>
            <p>${doc.description}</p>
            <p><strong>Price:</strong> ${doc.price || 'Not specified'}</p>
            <p><strong>File:</strong> ${doc.fileName}</p>
            <p><strong>Uploaded:</strong> ${new Date(doc.uploadDate).toLocaleDateString()}</p>
            <div class="request-actions">
                <button class="approve-btn" onclick="downloadDocument(${index})">Download</button>
                <button class="reject-btn" onclick="deleteDocument(${index})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Download Document
function downloadDocument(docIndex) {
    const documents = JSON.parse(localStorage.getItem('documents')) || [];
    const doc = documents[docIndex];
    
    if (doc && doc.fileData) {
        const link = document.createElement('a');
        link.href = doc.fileData;
        link.download = doc.fileName;
        link.click();
    }
}

// Delete Document
function deleteDocument(docIndex) {
    if (!confirm('Are you sure you want to delete this document?')) {
        return;
    }
    
    const documents = JSON.parse(localStorage.getItem('documents')) || [];
    documents.splice(docIndex, 1);
    localStorage.setItem('documents', JSON.stringify(documents));
    
    loadAdminDocuments();
    loadDocuments();
}

// Load Admin Reviews
function loadAdminReviews() {
    const reviews = JSON.parse(localStorage.getItem('reviews')) || [];
    const documents = JSON.parse(localStorage.getItem('documents')) || [];
    const reviewsList = document.getElementById('reviewsList');
    
    if (!reviewsList) return;
    
    if (reviews.length === 0) {
        reviewsList.innerHTML = '<p>No reviews yet.</p>';
        return;
    }
    
    reviewsList.innerHTML = reviews.map(review => {
        const doc = documents[review.docIndex] || {title: 'Deleted Document'};
        return `
            <div class="review-item">
                <h3>${doc.title}</h3>
                <div class="stars">${'⭐'.repeat(review.rating)}</div>
                <p><strong>${review.name}:</strong> ${review.text}</p>
                <p><small>${new Date(review.date).toLocaleDateString()}</small></p>
            </div>
        `;
    }).join('');
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initializeData();
    
    // Check if on browse page
    if (document.getElementById('documentsGrid')) {
        loadDocuments();
    }
    
    // Check if on admin page
    if (document.getElementById('loginSection')) {
        checkAdminLogin();
    }
});

// Close modals when clicking outside
window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});