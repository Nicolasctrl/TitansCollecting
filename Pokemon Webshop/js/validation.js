document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('contactForm');
    const successMessage = document.querySelector('.success-message');

    if (form) {
        form.addEventListener('submit', function(event) {
            event.preventDefault(); 
            
            // Haal alle waarden op
            const naam = document.getElementById('naam').value.trim();
            const email = document.getElementById('email').value.trim();
            const doelgroep = document.getElementById('doelgroep').value; 
            const bericht = document.getElementById('bericht').value.trim();

            if (!naam || !email || !doelgroep || !bericht) {
                alert('Zorg ervoor dat alle verplichte velden zijn ingevuld.');
                return;
            }

            console.log('Formulier succesvol verzonden:', { naam, email, doelgroep, bericht });

            form.style.display = 'none';
            successMessage.style.display = 'block';

            setTimeout(() => {
                successMessage.style.display = 'none';
                form.reset();
                form.style.display = 'block';
            }, 5000); 
        });
    }
});