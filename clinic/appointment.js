    function openCalendar(){
      // very small demo calendar picker — replace with a real datepicker if desired
      const date = prompt('Pick a preferred date (e.g. 2025-11-20)');
      if(date) document.getElementById('schedule').value = date;
    }


    function submitForm(){
      const full = document.getElementById('fullname').value.trim();
      if(!full){ alert('Please enter your fullname.'); document.getElementById('fullname').focus(); return }
      alert('Appointment request submitted for: ' + full + '\n(This is a static demo — wire up to your backend to process.)');
    }