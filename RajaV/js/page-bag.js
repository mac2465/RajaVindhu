/* page-bag.js — step 01
   Dynamic GST per product
*/
(function () {
    'use strict';

    var list = document.getElementById('bagLines');

    if (!list) {
        return;
    }


    /* =========================================================
       HELPERS
    ========================================================= */

    function getRate(l) {

        var rate = parseFloat(l.rate);

        return isNaN(rate) ? 0 : rate;
    }


    function getGSTRate(l) {

        var gstRate = parseFloat(l.gstRate);

        return isNaN(gstRate) ? 0 : gstRate;
    }


    function getQty(l) {

        var qty = parseInt(l.qty || 1, 10);

        if (isNaN(qty) || qty <= 0) {
            qty = 1;
        }

        return qty;
    }


    function getBaseAmount(l) {

        return getRate(l) * getQty(l);
    }


    function getGSTAmount(l) {

        var baseAmount = getBaseAmount(l);

        var gstRate = getGSTRate(l);

        return baseAmount * gstRate / 100;
    }


    function getFinalAmount(l) {

        return getBaseAmount(l) +
               getGSTAmount(l);
    }


    /* =========================================================
       RENDER BAG
    ========================================================= */

    function render() {

        var bag = BV.bag();


        list.innerHTML = bag.map(function (l, i) {

            var qty =
                getQty(l);

            var rate =
                getRate(l);

            var gstRate =
                getGSTRate(l);

            var baseAmount =
                getBaseAmount(l);

            var gstAmount =
                getGSTAmount(l);

            var finalAmount =
                getFinalAmount(l);


            return '' +

            '<div class="bag-line row g-3 g-sm-4 align-items-center" data-i="' + i + '">' +


                /* =================================================
                   PRODUCT IMAGE
                ================================================= */

                '<div class="col-auto">' +

                    '<div class="bag-thumb">' +

                        (
                            l.image

                            ? '<img src="' +
                                l.image +
                                '" alt="' +
                                (l.name || '') +
                                '" class="img-fluid">'

                            : ''
                        ) +

                    '</div>' +

                '</div>' +


                /* =================================================
                   PRODUCT DETAILS
                ================================================= */

                '<div class="col-12 col-sm order-sm-1">' +

                    '<p class="bag-name">' +

                        (l.name || '') +

                    '</p>' +


                    /* ---------------------------------------------
                       PRICE / GST INFORMATION
                    --------------------------------------------- */

                    '<div class="bag-price-details">' +

                        '<small>' +

                            'Rate: ' +
                            BV.inr(rate) +

                            ' × ' +
                            qty +

                        '</small>' +

                        '<br>' +

                        '<small>' +

                            'GST: ' +
                            gstRate +
                            '%' +

                            ' (' +
                            BV.inr(gstAmount) +
                            ')' +

                        '</small>' +

                    '</div>' +


                    '<div class="d-flex flex-wrap align-items-center gap-3 mt-2">' +


                        /* =================================================
                           QUANTITY
                        ================================================= */

                        '<div class="qty">' +

                            '<button type="button" ' +

                                'data-step-qty="-1" ' +

                                'aria-label="Decrease quantity">' +

                                '−' +

                            '</button>' +


                            '<output aria-live="polite">' +

                                qty +

                            '</output>' +


                            '<button type="button" ' +

                                'data-step-qty="1" ' +

                                'aria-label="Increase quantity">' +

                                '+' +

                            '</button>' +

                        '</div>' +


                        /* =================================================
                           REMOVE
                        ================================================= */

                        '<button type="button" ' +

                            'class="btn btn-ghost" ' +

                            'data-remove>' +

                            'Remove' +

                        '</button>' +


                    '</div>' +

                '</div>' +


                /* =================================================
                   AMOUNT
                ================================================= */

                '<div class="col-auto ms-auto text-end order-sm-2">' +


                    /* Final amount including GST */

                    '<p class="bag-amount">' +

                        BV.inr(finalAmount) +

                    '</p>' +


                    /* Base amount */

                    '<p class="bag-break">' +

                        BV.inr(baseAmount) +

                        ' + GST ' +

                        gstRate +

                        '% (' +

                        BV.inr(gstAmount) +

                        ')' +

                    '</p>' +


                '</div>' +


            '</div>';

        }).join('');


        /* =========================================================
           EMPTY CART
        ========================================================= */

        var empty =
            document.querySelector('[data-empty]');


        if (empty) {

            empty.hidden =
                bag.length !== 0;
        }


        /* =========================================================
           NEXT BUTTON
        ========================================================= */

        var next =
            document.querySelector('[data-next]');


        if (next) {

            next.classList.toggle(
                'disabled',
                bag.length === 0
            );


            next.setAttribute(
                'aria-disabled',
                bag.length === 0
                    ? 'true'
                    : 'false'
            );
        }


        /* =========================================================
           UPDATE SUMMARY
        ========================================================= */

        BV.paintSummary(bag);
    }

    function getCartTotal() {
        var bag = JSON.parse(sessionStorage.getItem("BV_BAG") || "[]");

        var subtotal = 0;

        bag.forEach(function (item) {
            var rate = parseFloat(item.rate || 0);
            var qty = parseInt(item.qty || 1);

            subtotal += rate * qty;
        });

        return subtotal;
    }

    

    /* =========================================================
       QUANTITY / REMOVE EVENTS
    ========================================================= */

    list.addEventListener(
        'click',
        function (e) {

            var row =
                e.target.closest('.bag-line');


            if (!row) {
                return;
            }


            var bag =
                BV.bag();


            var i =
                parseInt(
                    row.dataset.i,
                    10
                );


            if (
                isNaN(i) ||
                !bag[i]
            ) {
                return;
            }


            var step =
                e.target.closest(
                    '[data-step-qty]'
                );


            /* =====================================================
               INCREASE / DECREASE
            ===================================================== */

            if (step) {

                var currentQty =
                    getQty(bag[i]);


                var change =
                    parseInt(
                        step.dataset.stepQty,
                        10
                    );


                if (isNaN(change)) {
                    change = 0;
                }


                bag[i].qty =
                    Math.max(
                        1,
                        currentQty + change
                    );


                /*
                 * GST automatically changes because
                 * BV.totals() and the calculations above
                 * use the new quantity.
                 */

                BV.setBag(bag);

                render();

                return;
            }


            /* =====================================================
               REMOVE PRODUCT
            ===================================================== */

            if (
                e.target.closest('[data-remove]')
            ) {

                bag.splice(i, 1);

                BV.setBag(bag);

                render();

                return;
            }

        }
    );


    /* =========================================================
       INITIAL RENDER
    ========================================================= */

    render();


    /* =========================================================
       RATE HOLD
    ========================================================= */

    BV.hold();

})();