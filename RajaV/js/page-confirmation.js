/* page-confirmation.js — step 04
   Reads the order written by page-payment.js
   Supports dynamic GST per product.
   Gets OrderId from BV.order()

   ADDED: Razorpay payment details are displayed and sent to
          RVOrder (RazorpayPaymentId / RazorpayOrderId /
          RazorpaySignature / PaymentGateway / PaymentStatus /
          PaymentDate / PaymentAmount).
          Also guards against saving the same order twice on
          a page refresh.
*/
(function () {
    'use strict';

    var o = BV.order();

    if (!o) return;


    /* =========================================================
       GET ORDER ID
       ========================================================= */

    /*
     * page-payment.js stores:
     *
     * OrderId: orderId
     * id:      orderId
     *
     * Prefer OrderId and use id as fallback.
     */

    var orderId =
        o.OrderId ||
        o.id ||
        "";


    console.log(
        "Confirmation OrderId:",
        orderId
    );


    /* =========================================================
       HELPERS
    ========================================================= */

    var set = function (sel, text) {

        var el = document.querySelector(sel);

        if (el && text !== undefined && text !== null) {
            el.textContent = text;
        }
    };


    var number = function (value) {

        var n = parseFloat(value);

        return isNaN(n) ? 0 : n;
    };


    var quantity = function (value) {

        var q = parseInt(value, 10);

        return isNaN(q) || q <= 0 ? 1 : q;
    };


    var inr = function (value) {

        return '₹ ' + Math.round(number(value))
            .toLocaleString('en-IN');
    };


    var readLocal = function (key) {

        try {

            var v = localStorage.getItem(key);

            return v ? JSON.parse(v) : null;

        }
        catch (e) {

            console.error(
                "Local read error for " + key + ":",
                e
            );

            return null;
        }
    };


    /* =========================================================
       RAZORPAY PAYMENT DETAILS  (NEW)

       Priority:
         1. the order saved by page-payment.js
         2. localStorage "paymentDetails"  (payment.html)
         3. localStorage "completedPayment" (payment.html)
    ========================================================= */

    function paymentInfo() {

        var p = readLocal('paymentDetails') || {};

        var c = readLocal('completedPayment') || {};

        var n = o.payment || {};


        var amount =
            number(
                o.paymentAmount ||
                n.Amount ||
                p.PaymentAmount ||
                c.PaymentAmount ||
                c.Amount ||
                0
            );


        return {

            gateway:
                o.paymentGateway ||
                n.Gateway ||
                p.PaymentGateway ||
                c.PaymentGateway ||
                'Razorpay',

            status:
                o.paymentStatus ||
                n.Status ||
                p.PaymentStatus ||
                c.PaymentStatus ||
                'Pending',

            date:
                o.paymentDate ||
                n.Date ||
                p.PaymentDate ||
                c.PaymentDate ||
                '',

            amount:
                amount,

            paymentId:
                o.razorpayPaymentId ||
                n.RazorpayPaymentId ||
                p.RazorpayPaymentId ||
                c.RazorpayPaymentId ||
                '',

            razorpayOrderId:
                o.razorpayOrderId ||
                n.RazorpayOrderId ||
                p.RazorpayOrderId ||
                c.RazorpayOrderId ||
                '',

            signature:
                o.razorpaySignature ||
                n.RazorpaySignature ||
                p.RazorpaySignature ||
                c.RazorpaySignature ||
                ''

        };
    }


    var pay = paymentInfo();


    console.log(
        "Confirmation payment details:",
        pay
    );


    /* =========================================================
       CALCULATE DYNAMIC GST
       Each product can have a different GST rate.
    ========================================================= */

    function calculateLine(l) {

        var qty = quantity(l.qty);

        var rate = number(l.rate);

        var gstRate = number(l.gstRate);

        var baseAmount =
            rate * qty;

        var gstAmount =
            baseAmount * gstRate / 100;

        var finalAmount =
            baseAmount + gstAmount;

        return {

            qty: qty,

            rate: rate,

            gstRate: gstRate,

            baseAmount: baseAmount,

            gstAmount: gstAmount,

            finalAmount: finalAmount

        };
    }


    /* =========================================================
       CALCULATE ORDER TOTALS
    ========================================================= */

    var subtotal = 0;

    var totalGST = 0;

    var totalAmount = 0;


    if (Array.isArray(o.lines)) {

        o.lines.forEach(function (l) {

            var line =
                calculateLine(l);

            subtotal +=
                line.baseAmount;

            totalGST +=
                line.gstAmount;

            totalAmount +=
                line.finalAmount;

        });
    }


    /* =========================================================
       ORDER DETAILS
    ========================================================= */

    set(
        '[data-order-id]',
        orderId
    );


    set(
        '[data-order-method]',
        o.method || ''
    );


    /* =========================================================
       PAYMENT DETAILS ON PAGE  (NEW)

       Add these hooks in confirmation.html where needed:

         <span data-payment-gateway></span>
         <span data-payment-status></span>
         <span data-payment-id></span>
         <span data-payment-order-id></span>
         <span data-payment-date></span>
         <span data-payment-amount></span>
    ========================================================= */

    set(
        '[data-payment-gateway]',
        pay.gateway
    );


    set(
        '[data-payment-status]',
        pay.status
    );


    set(
        '[data-payment-id]',
        pay.paymentId || 'Not available'
    );


    set(
        '[data-payment-order-id]',
        pay.razorpayOrderId || '—'
    );


    set(
        '[data-payment-date]',
        pay.date
            ? new Date(pay.date).toLocaleString('en-IN')
            : '—'
    );


    set(
        '[data-payment-amount]',
        inr(pay.amount || totalAmount)
    );


    /* =========================================================
       AMOUNT DETAILS
    ========================================================= */

    set(
        '[data-subtotal]',
        inr(subtotal)
    );


    set(
        '[data-gst-label]',
        'GST'
    );


    set(
        '[data-gst]',
        inr(totalGST)
    );


    set(
        '[data-total]',
        inr(totalAmount)
    );


    /* =========================================================
       CUSTOMER DETAILS
    ========================================================= */

    set(
        '[data-order-name]',
        o.name || 'Vault collection'
    );


    set(
        '[data-order-address]',
        o.address ||
        'Ameerpet X Road, Hyderabad – 500 073'
    );


    set(
        '[data-order-mode]',
        o.mode || ''
    );


    /* =========================================================
       PAGE TITLE
    ========================================================= */

    if (orderId) {

        document.title =
            'Order ' +
            orderId +
            ' confirmed — Bravissh Jewels';
    }


    /* =========================================================
       ORDER PRODUCTS
    ========================================================= */

    var box =
        document.querySelector(
            '[data-order-lines]'
        );


    if (
        box &&
        Array.isArray(o.lines) &&
        o.lines.length
    ) {

        box.innerHTML =
            o.lines.map(function (l) {

                var line =
                    calculateLine(l);

                return '' +

                    '<div class="summary-row">' +

                        '<span>' +

                            (l.name || '') +

                            ' ×' +

                            line.qty +

                            '<small style="display:block;">' +

                                'Rate: ' +

                                inr(line.rate) +

                                ' | GST: ' +

                                line.gstRate +

                                '%' +

                            '</small>' +

                        '</span>' +

                        '<span class="v">' +

                            inr(line.finalAmount) +

                        '</span>' +

                    '</div>';

            }).join('');
    }


    /* =========================================================
       SAVE COMPLETE ORDER TO API
    ========================================================= */

    saveOrderToApi(o);


    /* =========================================================
       SAVE ORDER API
    ========================================================= */

    function saveOrderToApi(order) {


        /* ---------------------------------------------------------
           GET ORDER ID AGAIN
           --------------------------------------------------------- */

        var saveOrderId =
            order.OrderId ||
            order.id ||
            "";


        /* ---------------------------------------------------------
           IMPORTANT VALIDATION
           --------------------------------------------------------- */

        if (!saveOrderId) {

            console.error(
                "OrderId is missing. Order cannot be saved."
            );

            alert(
                "Order ID is missing. Please go back and try again."
            );

            return;
        }


        /* ---------------------------------------------------------
           DO NOT SAVE THE SAME ORDER TWICE  (NEW)
           Refreshing confirmation.html used to re-post the order.
           --------------------------------------------------------- */

        var savedFlag =
            "bvSaved:" + saveOrderId;


        try {

            if (sessionStorage.getItem(savedFlag)) {

                console.log(
                    "Order already saved, skipping RVOrder call:",
                    saveOrderId
                );

                return;
            }

        }
        catch (e) {

            /* sessionStorage unavailable — continue with the save */

        }


        /* ---------------------------------------------------------
           CREATE API REQUEST
           --------------------------------------------------------- */

        var request = {

            /* IMPORTANT:
               This maps to @OrderId in RV_SaveOrder
            */

            OrderId:
                saveOrderId,


            PaymentMethod:
                (order.method || "")
                    .replace(/\s+/g, " ")
                    .trim(),


            OrderMode:
                (order.mode || "")
                    .replace(/\s+/g, " ")
                    .trim(),


            CustomerName:
                (order.name || "")
                    .trim(),


            CustomerAddress:
                (order.address || "")
                    .replace(/\s+/g, " ")
                    .trim(),


            SubTotal:
                parseFloat(
                    order.subtotal ||
                    subtotal ||
                    0
                ),


            GSTLabel:
                (order.gstLabel || "GST")
                    .replace(/\s+/g, " ")
                    .trim(),


            GST:
                parseFloat(
                    order.gst ||
                    totalGST ||
                    0
                ),


            TotalAmount:
                parseFloat(
                    order.total ||
                    totalAmount ||
                    0
                ),


            /* =================================================
               RAZORPAY PAYMENT DETAILS  (NEW)

               Map these to the matching parameters in
               RV_SaveOrder:

                 @PaymentGateway
                 @PaymentStatus
                 @PaymentDate
                 @PaymentAmount
                 @RazorpayPaymentId
                 @RazorpayOrderId
                 @RazorpaySignature
            ================================================= */

            PaymentGateway:
                (pay.gateway || "Razorpay")
                    .replace(/\s+/g, " ")
                    .trim(),


            PaymentStatus:
                (pay.status || "Pending")
                    .replace(/\s+/g, " ")
                    .trim(),


            PaymentDate:
                pay.date ||
                new Date().toISOString(),


            PaymentAmount:
                parseFloat(
                    pay.amount ||
                    order.total ||
                    totalAmount ||
                    0
                ),


            RazorpayPaymentId:
                (pay.paymentId || "").trim(),


            RazorpayOrderId:
                (pay.razorpayOrderId || "").trim(),


            RazorpaySignature:
                (pay.signature || "").trim(),


            Lines:
                (order.lines || [])
                    .map(function (l) {

                        return {

                            ProductCode:
                                l.productCode || "",

                            ItemCode:
                                l.itemCode || "",

                            Name:
                                l.name || "",

                            Qty:
                                parseInt(
                                    l.qty || 1,
                                    10
                                ),

                            Rate:
                                parseFloat(
                                    l.rate || 0
                                ),

                            GSTRate:
                                parseFloat(
                                    l.gstRate || 0
                                ),

                            GSTAmount:
                                parseFloat(
                                    l.gstAmount || 0
                                ),

                            Amount:
                                parseFloat(
                                    l.amount || 0
                                )

                        };

                    })

        };


        /* =========================================================
           DEBUG REQUEST
        ========================================================= */

        console.log(
            "================================="
        );

        console.log(
            "RVOrder Request"
        );

        console.log(
            "OrderId:",
            request.OrderId
        );

        console.log(
            "PaymentMethod:",
            request.PaymentMethod
        );

        console.log(
            "PaymentGateway:",
            request.PaymentGateway
        );

        console.log(
            "PaymentStatus:",
            request.PaymentStatus
        );

        console.log(
            "RazorpayPaymentId:",
            request.RazorpayPaymentId
        );

        console.log(
            "RazorpayOrderId:",
            request.RazorpayOrderId
        );

        console.log(
            "PaymentAmount:",
            request.PaymentAmount
        );

        console.log(
            "CustomerName:",
            request.CustomerName
        );

        console.log(
            "SubTotal:",
            request.SubTotal
        );

        console.log(
            "GST:",
            request.GST
        );

        console.log(
            "TotalAmount:",
            request.TotalAmount
        );

        console.log(
            "Complete Request:",
            request
        );

        console.log(
            "================================="
        );


        /* =========================================================
           CALL API
        ========================================================= */

        fetch(
            "../api/Retail/RVOrder",
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify(request)
            }
        )

        .then(function (response) {

            if (!response.ok) {

                throw new Error(
                    "HTTP Error: " +
                    response.status
                );
            }

            return response.json();

        })

        .then(function (data) {

            console.log(
                "RVOrder API response:",
                data
            );


            /* Mark as saved so a refresh does not re-post */

            try {

                sessionStorage.setItem(
                    savedFlag,
                    "1"
                );

            }
            catch (e) { }


            alert(
                "Order " +
                request.OrderId +
                " saved successfully"
            );

        })

        .catch(function (error) {

            console.error(
                "RVOrder API error:",
                error
            );


            alert(
                "Error saving order: " +
                error.message
            );

        });

    }


})();
