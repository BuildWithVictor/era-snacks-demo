const meals = [
  { name: 'Pomfret Fry', protein: 42, calories: 430, type: 'non-veg', image: 'assets/images/pomfret.jpg', description: 'Spiced pomfret with fresh greens and citrus.' },
  { name: 'Tilapia Fillet', protein: 40, calories: 400, type: 'non-veg', image: 'assets/images/tilapia.jpg', description: 'Grilled tilapia with herbs and lemon.' },
  { name: 'Herbed Chicken Breast', protein: 36, calories: 350, type: 'non-veg', image: 'assets/images/chicken-breast.jpg', description: 'Tender chicken breast with a bright herb finish.' },
  { name: 'Thecha Chicken', protein: 48, calories: 540, type: 'non-veg', image: 'assets/images/thecha-chicken.jpg', description: 'Bold chilli chicken made for serious flavour.' },
  { name: 'Paneer Pesto', protein: 30, calories: 460, type: 'veg', image: 'assets/images/paneer.jpg', description: 'Charred paneer with fragrant green pesto.' },
  { name: 'Green Curry Bowl', protein: 28, calories: 390, type: 'veg', image: 'assets/images/green-curry.jpg', description: 'A comforting green curry packed with vegetables.' }
];

const mealCard = (meal, selectable = false) => `
  <article class="meal-card${selectable ? ' selectable' : ''}"
    ${selectable ? `data-meal="${meal.name}" role="button" tabindex="0" aria-pressed="false" aria-label="Add ${meal.name} to your box"` : ''}>
    <div class="meal-photo"><img src="${meal.image}" alt="${meal.name} high-protein meal" loading="lazy" decoding="async" width="720" height="560"></div>
    <div class="meal-copy">
      <div class="meal-top"><span class="food-dot ${meal.type}"></span><span>${meal.type === 'veg' ? 'VEG' : 'NON-VEG'}</span></div>
      <h3>${meal.name}</h3><p>${meal.description}</p>
      <div class="macros"><strong>${meal.protein}G <small>PROTEIN</small></strong><strong>${meal.calories} <small>KCAL</small></strong></div>
      ${selectable ? '<span class="select-label">ADD TO BOX</span>' : ''}
    </div>
  </article>`;

const toast = message => {
  const element = document.querySelector('#toast');
  if (!element) return;
  element.textContent = message;
  element.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.classList.remove('show'), 2800);
};

const menuGrid = document.querySelector('#mealGrid');
if (menuGrid) {
  const liveLabel = document.createElement('p');
  liveLabel.className = 'sr-only';
  liveLabel.setAttribute('aria-live', 'polite');
  menuGrid.before(liveLabel);
  const renderMeals = filter => {
    const visible = meals.filter(meal => filter === 'all' || meal.type === filter || (filter === 'high' && meal.protein >= 40));
    menuGrid.innerHTML = visible.map(meal => mealCard(meal)).join('');
    liveLabel.textContent = `${visible.length} meals shown.`;
  };
  const buttons = document.querySelectorAll('[data-filter]');
  buttons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.classList.contains('active')));
    button.addEventListener('click', () => {
      buttons.forEach(item => { item.classList.remove('active'); item.setAttribute('aria-pressed', 'false'); });
      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');
      renderMeals(button.dataset.filter);
    });
  });
  renderMeals('all');
}

const builder = document.querySelector('#builderMeals');
if (builder) {
  const selected = new Set();
  const continueButton = document.querySelector('#continueBox');
  const selectedList = document.querySelector('#selectedList');
  builder.innerHTML = meals.map(meal => mealCard(meal, true)).join('');
  const updateBox = () => {
    const chosen = meals.filter(meal => selected.has(meal.name));
    document.querySelector('#boxCount').textContent = `${chosen.length} / 5`;
    document.querySelector('#proteinTotal').textContent = `${chosen.reduce((sum, meal) => sum + meal.protein, 0)}G`;
    document.querySelector('#calorieTotal').textContent = chosen.reduce((sum, meal) => sum + meal.calories, 0);
    selectedList.innerHTML = chosen.length ? `<p class="selected-heading">Selected meals</p><ul>${chosen.map(meal => `<li>${meal.name}</li>`).join('')}</ul>` : '<p>Choose five meals to complete your box.</p>';
    continueButton.disabled = chosen.length !== 5;
    continueButton.textContent = chosen.length === 5 ? 'Continue With This Box' : `Choose ${5 - chosen.length} More`;
  };
  const toggleMeal = card => {
    const name = card.dataset.meal;
    if (selected.has(name)) selected.delete(name);
    else if (selected.size < 5) selected.add(name);
    else { toast('Your five-meal box is full. Remove one to make a change.'); return; }
    const isSelected = selected.has(name);
    card.classList.toggle('selected', isSelected);
    card.setAttribute('aria-pressed', String(isSelected));
    card.setAttribute('aria-label', `${isSelected ? 'Remove' : 'Add'} ${name} ${isSelected ? 'from' : 'to'} your box`);
    card.querySelector('.select-label').textContent = isSelected ? 'IN YOUR BOX ✓' : 'ADD TO BOX';
    updateBox();
  };
  builder.addEventListener('click', event => { const card = event.target.closest('[data-meal]'); if (card) toggleMeal(card); });
  builder.addEventListener('keydown', event => {
    const card = event.target.closest('[data-meal]');
    if (card && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); toggleMeal(card); }
  });
  continueButton.addEventListener('click', () => toast('Box complete — your five meals and nutrition totals are ready.'));
  updateBox();
}

const feedbackButtons = document.querySelectorAll('[data-feedback]');
feedbackButtons.forEach(button => {
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    feedbackButtons.forEach(item => { item.classList.remove('active'); item.setAttribute('aria-pressed', 'false'); });
    button.classList.add('active'); button.setAttribute('aria-pressed', 'true');
    const result = document.querySelector('#feedbackResult');
    if (result) result.textContent = `${button.textContent} selected. Thanks — your preference has been recorded.`;
  });
});

const weeklyMenus = { current: [meals[0], meals[3], meals[4], meals[5]], next: [meals[1], meals[2], meals[3], meals[4]] };
const weekButtons = document.querySelectorAll('[data-week]');
const weekStage = document.querySelector('#weekStage');
const renderWeek = week => {
  if (!weekStage) return;
  weekStage.innerHTML = `<h3>${week === 'current' ? "This week's" : "Next week's"} lineup</h3><p>${week === 'current' ? 'Ready to browse, swap and build into your box.' : 'A fresh rotation arriving next week.'}</p><ul class="week-list">${weeklyMenus[week].map(meal => `<li><span>${meal.name}</span><strong>${meal.protein}G</strong></li>`).join('')}</ul>`;
};
weekButtons.forEach(button => {
  button.setAttribute('aria-pressed', String(button.classList.contains('active')));
  button.addEventListener('click', () => {
    weekButtons.forEach(item => { item.classList.remove('active'); item.setAttribute('aria-pressed', 'false'); });
    button.classList.add('active'); button.setAttribute('aria-pressed', 'true'); renderWeek(button.dataset.week);
  });
});
if (weekStage) renderWeek('current');

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#nav') || document.querySelector('.site-header nav');
if (menuButton && navigation) {
  if (!navigation.id) navigation.id = 'nav';
  menuButton.setAttribute('aria-controls', navigation.id);
  menuButton.addEventListener('click', () => {
    const open = navigation.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); menuButton.textContent = open ? '✕' : '☰';
  });
  navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    navigation.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Open menu'); menuButton.textContent = '☰';
  }));
}

const reveals = document.querySelectorAll('.reveal');
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) reveals.forEach(element => element.classList.add('visible'));
else {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  reveals.forEach(element => observer.observe(element));
}
