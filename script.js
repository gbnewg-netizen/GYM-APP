let userData = {
  name: '',
  gender: '',
  goal: '',
  weight: 0,
  targetCalories: 0,
  targetProtein: 0,
  schedule: {},
  mealCount: 0,
  mealTimes: []
};

// Check if user already finished setup previously!
window.onload = function() {
  const savedData = localStorage.getItem('gymAppData');
  if (savedData) {
    userData = JSON.parse(savedData);
    showDashboard();
  }
};

function selectGender(gender) {
  userData.gender = gender;
  const buttons = document.querySelectorAll('#step-2 .option-btn');
  buttons.forEach(btn => btn.classList.remove('selected'));
  event.target.classList.add('selected');
  document.getElementById('step-2-next').removeAttribute('disabled');
}

function selectGoal(goal) {
  userData.goal = goal;
  const buttons = document.querySelectorAll('.goal-btn');
  buttons.forEach(btn => btn.classList.remove('selected'));
  event.target.classList.add('selected');
  document.getElementById('step-3-next').removeAttribute('disabled');
}

function calculateTargets() {
  const weight = userData.weight;
  if (userData.goal === 'Build Muscle' || userData.goal === 'Gain Strength') {
    userData.targetCalories = Math.round(weight * 33);
    userData.targetProtein = Math.round(weight * 2.0);
  } else if (userData.goal === 'Lose Weight') {
    userData.targetCalories = Math.round(weight * 24);
    userData.targetProtein = Math.round(weight * 2.2);
  }
}

function nextStep(currentStep) {
  if (currentStep === 1) {
    const nameInput = document.getElementById('user-name').value.trim();
    if (!nameInput) return alert('Please enter your name!');
    userData.name = nameInput;
    document.getElementById('welcome-title').innerText = `Welcome, ${userData.name}! 👋`;
    document.getElementById('step-1').classList.add('hidden');
    document.getElementById('step-2').classList.remove('hidden');
  } 
  else if (currentStep === 2) {
    document.getElementById('step-2').classList.add('hidden');
    document.getElementById('step-3').classList.remove('hidden');
  }
  else if (currentStep === 3) {
    document.getElementById('step-3').classList.add('hidden');
    document.getElementById('step-4').classList.remove('hidden');
  }
  else if (currentStep === 4) {
    const weightInput = parseFloat(document.getElementById('user-weight').value);
    if (!weightInput || weightInput <= 0) return alert('Please enter a valid weight!');
    userData.weight = weightInput;
    calculateTargets();
    
    document.getElementById('step-4').classList.add('hidden');
    document.getElementById('step-5').classList.remove('hidden');
  }
  else if (currentStep === 5) {
    userData.schedule = {
      Monday: document.getElementById('day-mon').value,
      Tuesday: document.getElementById('day-tue').value,
      Wednesday: document.getElementById('day-wed').value,
      Thursday: document.getElementById('day-thu').value,
      Friday: document.getElementById('day-fri').value,
      Saturday: document.getElementById('day-sat').value,
      Sunday: document.getElementById('day-sun').value
    };

    document.getElementById('step-5').classList.add('hidden');
    document.getElementById('step-6').classList.remove('hidden');
  }
}

function setMealCount(count) {
  userData.mealCount = count;
  
  const buttons = document.querySelectorAll('.meal-count-btn');
  buttons.forEach(btn => btn.classList.remove('selected'));
  event.target.classList.add('selected');

  const container = document.getElementById('meal-times-container');
  container.innerHTML = '';

  for (let i = 1; i <= count; i++) {
    container.innerHTML += `
      <div class="day-row">
        <span>Meal ${i} Time</span>
        <input type="time" id="meal-time-${i}" required style="width: 130px;" />
      </div>
    `;
  }

  document.getElementById('finish-btn').removeAttribute('disabled');
}

function finishSetup() {
  userData.mealTimes = [];
  for (let i = 1; i <= userData.mealCount; i++) {
    const timeVal = document.getElementById(`meal-time-${i}`).value;
    if (!timeVal) return alert(`Please pick a time for Meal ${i}`);
    userData.mealTimes.push(timeVal);
  }

  // Save to browser LocalStorage permanently!
  localStorage.setItem('gymAppData', JSON.stringify(userData));

  document.getElementById('step-6').classList.add('hidden');
  showDashboard();
}

function showDashboard() {
  document.querySelectorAll('.step-card').forEach(card => card.classList.add('hidden'));
  document.getElementById('dashboard').classList.remove('hidden');

  document.getElementById('dash-greeting').innerText = `Hello, ${userData.name}! 💪`;
  
  // Find current day focus
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayName = days[new Date().getDay()];
  const todayWorkout = userData.schedule[todayName] || 'Rest Day';

  document.getElementById('dash-today-focus').innerText = `Today (${todayName}): ${todayWorkout}`;
  document.getElementById('dash-calories').innerText = `${userData.targetCalories} kcal`;
  document.getElementById('dash-protein').innerText = `${userData.targetProtein} g`;
}

function resetAllData() {
  if (confirm('Are you sure you want to reset your profile and restart setup?')) {
    localStorage.removeItem('gymAppData');
    location.reload();
  }
}

// Workout Timer Logic
let timerInterval = null;
let secondsElapsed = 0;
let isTimerRunning = false;

function toggleTimer() {
  const btn = document.getElementById('timer-start-btn');
  if (!isTimerRunning) {
    isTimerRunning = true;
    btn.innerText = 'Pause Workout';
    btn.style.backgroundColor = '#ffb300';

    timerInterval = setInterval(() => {
      secondsElapsed++;
      updateTimerDisplay();
    }, 1000);
  } else {
    isTimerRunning = false;
    btn.innerText = 'Resume Workout';
    btn.style.backgroundColor = '#00e676';
    clearInterval(timerInterval);
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  isTimerRunning = false;
  secondsElapsed = 0;
  updateTimerDisplay();
  const btn = document.getElementById('timer-start-btn');
  btn.innerText = 'Start Workout';
  btn.style.backgroundColor = '#00e676';
}

function updateTimerDisplay() {
  const hrs = Math.floor(secondsElapsed / 3600).toString().padStart(2, '0');
  const mins = Math.floor((secondsElapsed % 3600) / 60).toString().padStart(2, '0');
  const secs = (secondsElapsed % 60).toString().padStart(2, '0');
  document.getElementById('timer-display').innerText = `${hrs}:${mins}:${secs}`;
}