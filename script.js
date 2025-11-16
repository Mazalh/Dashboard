// Чекаємо, поки DOM (структура HTML) повністю завантажиться
document.addEventListener("DOMContentLoaded", () => {
    
    // 1. Знаходимо елементи
    const navContainer = document.querySelector('.user-card__nav');
    const navLinks = document.querySelectorAll('.user-card__nav-link');
    const activityCards = document.querySelectorAll('.activity-card'); // <--- ПЕРЕВІРТЕ ЦЕЙ КЛАС

    /**
     * Головна функція для завантаження та відображення даних
     * @param {string} timeframe - "daily" або "weekly"
     */
    const updateDashboard = async (timeframe) => {
        try {
            // 2. Завантажуємо дані з data.json
            const response = await fetch('data.json'); // Ваш скріншот показує, що це працює 👍
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();

            // 3. Оновлюємо кожну картку
            activityCards.forEach(card => {
                // 3a. Отримуємо назву з data-атрибуту (Work, Play, ...)
                // !! ДУЖЕ ВАЖЛИВО !!
                const activityTitle = card.dataset.activity; 

                // 3b. Знаходимо відповідний об'єкт в data.json
                const activityData = data.find(item => item.title === activityTitle);

                if (activityData) {
                    // 3c. Отримуємо дані для обраного timeframe
                    const { current, previous } = activityData.timeframes[timeframe];
                    
                    // 3d. Генеруємо текст для "минулого" періоду
                    let previousText = "";
                    if (timeframe === 'daily') {
                        previousText = `Yesterday - ${previous}hr${previous !== 1 ? 's' : ''}`;
                    } else if (timeframe === 'weekly') {
                        previousText = `Last Week - ${previous}hr${previous !== 1 ? 's' : ''}`;
                    }

                    // 3e. Знаходимо елементи всередині картки та оновлюємо їх
                    // !! ПЕРЕВІРТЕ ЦІ КЛАСИ ДУЖЕ УВАЖНО !!
                    const timeElement = card.querySelector('.activity-card__time');
                    const previousElement = card.querySelector('.activity-card__previous');

                    if (timeElement && previousElement) {
                        timeElement.textContent = `${current}hr${current !== 1 ? 's' : ''}`;
                        previousElement.textContent = previousText;
                    } else {
                        console.error(`Не вдалося знайти .activity-card__time або .activity-card__previous у картці: ${activityTitle}`);
                    }
                }
            });

        } catch (error) {
            console.error("Could not fetch or update data:", error);
        }
    };

    /**
     * Обробник кліку на навігацію (Daily, Weekly)
     */
    navContainer.addEventListener('click', (event) => {
        if (event.target.classList.contains('user-card__nav-link')) {
            event.preventDefault(); 
            navLinks.forEach(link => link.classList.remove('active'));
            event.target.classList.add('active');
            const selectedTimeframe = event.target.dataset.timeframe;
            updateDashboard(selectedTimeframe);
        }
    });

    // 4. Початкове завантаження (Weekly за замовчуванням)
    updateDashboard('weekly');

});