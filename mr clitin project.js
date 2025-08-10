// Global State
const state = {
  currentStep: 1,
  formHistory: [],
  dropdownData: {
    sites: ['Jos', 'Lagos'],
    equipments: ['12 Tire MAN Diesel', 'Jack Howo', 'Shantai Bulldozer', 'Volvo Dump Truck'],
    facilitators: ['Jibrin', 'Ismali Mohammed'],
    owners: ['Hauna Ismali', 'Sadi Salisu', 'Victor Ugwu', 'Khalifa Abdullahi Falala'],
     operators: ['Tanko', 'Ali', 'Aker', 'Ismali'],
  },
  timeoutId: null,
};

// Event Listeners
document.addEventListener('DOMContentLoaded', initializeApp);
document.addEventListener('mousemove', resetTimeout);
document.addEventListener('keypress', resetTimeout);
document.addEventListener('click', resetTimeout);

const dataEntryForm = document.getElementById('dataEntryForm');
dataEntryForm.addEventListener('click', handleNavigation);
dataEntryForm.addEventListener('change', handleDynamicFields);
dataEntryForm.addEventListener('submit', handleFormSubmit);

// Initialization
function initializeApp() {
  populateAllDropdowns();
  showStep(state.currentStep);
  resetTimeout();
}

// Timeout Functions
function resetTimeout() {
  clearTimeout(state.timeoutId);
  state.timeoutId = setTimeout(showTimeoutOverlay, 900000); // 15 minutes
}

function showTimeoutOverlay() {
  document.getElementById('timeout-overlay').style.display = 'flex';
}

// Navigation and UI
function showStep(step) {
  document.querySelectorAll('.step').forEach(s => s.classList.add('hidden'));
  const currentStepElement = document.getElementById(`step-${step}`);
  if (currentStepElement) {
    currentStepElement.classList.remove('hidden');
  }
}

function handleNavigation(event) {
  const target = event.target;
  if (target.classList.contains('next-btn')) {
    if (validateStep(state.currentStep)) {
      state.formHistory.push(state.currentStep);
      state.currentStep++;
      showStep(state.currentStep);
    }
  } else if (target.classList.contains('back-btn')) {
    const prevStep = state.formHistory.pop();
    if (prevStep) {
      state.currentStep = prevStep;
      showStep(state.currentStep);
    }
  } else if (target.classList.contains('back-to-start-btn')) {
    saveAndResetForm();
  }
}

// Datalist Population
function populateDatalist(datalistId, dataArray) {
  const datalist = document.getElementById(datalistId);
  if (datalist && dataArray) {
    datalist.innerHTML = dataArray.map(item => `<option value="${item}"></option>`).join('');
  }
}

function populateAllDropdowns() {
  const { sites, equipments } = state.dropdownData;
  populateDatalist('site-options', sites);
  populateDatalist('equipment-options', equipments);
}

// Dynamic Field Logic
function handleDynamicFields(event) {
  const target = event.target;
  if (target.type === 'radio' && target.name === 'renewalMade') {
    toggleRenewalOptions(target.value === 'Yes');
  } else if (target.type === 'radio' && target.name === 'otherPayments') {
    handleOtherPayments(target.value);
  } else if (target.type === 'radio' && target.name === 'equipmentUsed') {
    toggleUsageOptions(target.value === 'Yes');
  } else if (target.type === 'radio' && target.name === 'breakdown') {
    toggleBreakdownOptions(target.value === 'Yes');
  } else if (target.id === 'lease-start-date' || target.id === 'lease-end-date') {
    calculateLeaseRemainder();
  } else if (target.type === 'radio' && target.name === 'done') {
    handleFinalSubmission(target.value);
  }
}

function toggleRenewalOptions(isYes) {
  document.getElementById('renewal-options').classList.toggle('hidden', !isYes);
}

function toggleUsageOptions(isUsed) {
  document.getElementById('usage-yes-options').classList.toggle('hidden', !isUsed);
  document.getElementById('usage-no-options').classList.toggle('hidden', isUsed);
}

function toggleBreakdownOptions(isBreakdown) {
  document.getElementById('breakdown-remarks-div').classList.toggle('hidden', !isBreakdown);
}

function handleOtherPayments(choice) {
  if (choice === 'Yes') {
    alert("You selected 'Yes' for other payments. This is where you would handle additional entries or logic.");
  } else {
    state.formHistory.push(state.currentStep);
    state.currentStep++;
    showStep(state.currentStep);
  }
}

function handleFinalSubmission(choice) {
  document.getElementById('final-submit-div').classList.toggle('hidden', choice !== 'Yes');
  document.getElementById('back-to-start-div').classList.toggle('hidden', choice !== 'No');
}

// Form Submission & Validation
function handleFormSubmit(e) {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData.entries());
  google.script.run.withSuccessHandler(resetFormAndShowSuccess).saveData(data);
}

function validateStep(step) {
  const stepElement = document.getElementById(`step-${step}`);
  if (!stepElement) return false;
  
  const requiredInputs = stepElement.querySelectorAll('[required]');
  let isValid = true;
  requiredInputs.forEach(input => {
    if (!input.value) {
      isValid = false;
      input.style.border = '2px solid red';
    } else {
      input.style.border = '1px solid #333';
    }
  });
  
  const requiredRadios = stepElement.querySelectorAll('input[type="radio"]');
  if (requiredRadios.length > 0 && !stepElement.querySelector('input[type="radio"]:checked')) {
    isValid = false;
  }
  
  return isValid;
}

function calculateLeaseRemainder() {
  const startDate = new Date(document.getElementById('lease-start-date').value);
  const endDate = new Date(document.getElementById('lease-end-date').value);
  const today = new Date(document.getElementById('date').value);

  if (startDate && endDate && today) {
    const totalLeaseDays = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24));
    const elapsedDays = Math.floor((today - startDate) / (1000 * 60 * 60 * 24));
    const adjustedRemainingDays = totalLeaseDays - elapsedDays;

    document.getElementById('lease-remainder-display').innerHTML = `
      <p><strong>Total Lease Days:</strong> ${totalLeaseDays}</p>
      <p><strong>Elapsed Days:</strong> ${elapsedDays}</p>
      <p><strong>Adjusted Remaining Days:</strong> ${adjustedRemainingDays}</p>
    `;
  }
}

function resetFormAndShowSuccess(response) {
  alert(response);
  document.getElementById('dataEntryForm').reset();
  state.currentStep = 1;
  state.formHistory = [];
  showStep(state.currentStep);
}

function saveAndResetForm() {
  const formData = new FormData(document.getElementById('dataEntryForm'));
  const data = Object.fromEntries(formData.entries());
  google.script.run.withSuccessHandler(resetFormAndShowSuccess).saveData(data);
}