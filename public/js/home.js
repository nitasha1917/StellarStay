
    window.addEventListener('load', function () {
        let slideIndex = 0;
        const slidesContainer = document.querySelector('.slides');
        const slides = document.querySelectorAll('.slide');
        const totalSlides = slides.length;
        const prevBtn = document.querySelector('.prev');
        const nextBtn = document.querySelector('.next');

        if (!slidesContainer || totalSlides === 0) {
            console.error("Slideshow elements not found.");
            return;
        }

        // Function to show a slide at a specific index
        function showSlide(index) {
            const offset = -index * 100;
            slidesContainer.style.transform = `translateX(${offset}%)`;
        }

        // Move slides forward/backward
        function moveSlide(step) {
            slideIndex = (slideIndex + step + totalSlides) % totalSlides;
            showSlide(slideIndex);
        }

        // Set up automatic slide
        let slideInterval = setInterval(() => moveSlide(1), 5000);

        // Manual controls
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                clearInterval(slideInterval);
                moveSlide(-1);
                slideInterval = setInterval(() => moveSlide(1), 5000);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                clearInterval(slideInterval);
                moveSlide(1);
                slideInterval = setInterval(() => moveSlide(1), 5000);
            });
        }

        // Show the first slide
        showSlide(slideIndex);
    });

