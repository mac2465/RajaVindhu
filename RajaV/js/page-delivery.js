/* page-delivery.js — step 02 */
(function () {
    'use strict';

    var form = document.getElementById('deliveryForm');

    if (!form) {
        return;
    }

    // Delivery fields only
    var fields = [
        'name',
        'phone',
        'address',
        'city',
        'pin',
        'mode'
    ];

    var saved = BV.delivery();


    // Load saved delivery information
    fields.forEach(function (k) {

        var el = form.elements[k];

        if (el && saved[k]) {
            el.value = saved[k];
        }

    });


    // Collect delivery information
    function collect() {

        var d = {};

        fields.forEach(function (k) {

            var el = form.elements[k];

            if (el) {
                d[k] = (el.value || '').trim();
            }

        });

        return d;
    }


    // Save while typing
    form.addEventListener('input', function () {

        BV.setDelivery(collect());

    });


    // Submit delivery form
    form.addEventListener('submit', function (e) {

        e.preventDefault();

        var d = collect();
        var ok = true;


        // Required fields
        [
            'name',
            'phone',
            'address',
            'city',
            'pin'
        ].forEach(function (k) {

            var el = form.elements[k];

            if (!el) {
                return;
            }

            var bad = !d[k];


            // Mobile validation
            if (k === 'phone') {

                bad =
                    d[k].replace(/\D/g, '').length < 10;

            }


            // PIN validation
            if (k === 'pin') {

                bad =
                    !/^\d{3}\s?\d{3}$/.test(d[k]);

            }


            el.classList.toggle(
                'is-invalid',
                bad
            );


            if (bad && ok) {

                el.focus();

                ok = false;

            }

        });


        if (!ok) {
            return;
        }


        // Save delivery information
        BV.setDelivery(d);


        // Go to payment
        location.href = 'payment.html';

    });


    // Update cart summary
    BV.paintSummary();


    // Start rate hold
    BV.hold();

})();