
/* order.js — shared checkout state for Bravissh Jewels */

(function () {

    'use strict';


    /* ============================================================
       LOAD ANGULARJS DYNAMICALLY
       ============================================================ */

    function loadAngularJS(callback) {

        if (window.angular) {

            console.log("AngularJS already loaded");

            callback();

            return;
        }

        var script = document.createElement("script");

        script.src =
            "https://ajax.googleapis.com/ajax/libs/angularjs/1.8.3/angular.min.js";

        script.onload = function () {

            console.log("AngularJS loaded successfully");
            console.log(
                "AngularJS Version:",
                angular.version.full
            );

            callback();
        };

        script.onerror = function () {

            console.error(
                "Failed to load AngularJS"
            );

        };

        document.head.appendChild(script);
    }


    /* ============================================================
       ANGULARJS INITIALIZATION
       ============================================================ */

    function initAngularJS() {

        if (!window.angular) {

            console.error(
                "AngularJS is not available."
            );

            return;
        }

        var app;

        try {

            app =
                angular.module("BravisshApp");

        }
        catch (e) {

            app =
                angular.module(
                    "BravisshApp",
                    []
                );

        }


        /* =========================================================
           PRODUCT / CART CONTROLLER
           ========================================================= */

        app.controller("ProductController", [
            "$scope",
            "$http",

            function ($scope, $http) {

                $scope.ProductList = [];

                $scope.ItemList = [];

                $scope.Totals = {

                    sub: 0,
                    gst: 0,
                    total: 0,
                    count: 0

                };


                /* =================================================
                   RV PRODUCTS API
                   ================================================= */

                $scope.GetProducts = function () {

                    var request = {

                        Action: "GET",
                        PCId: 1,
                        PId: 1,
                        PStatus: "Active"

                    };


                    console.log(
                        "Calling RVProducts API:",
                        request
                    );


                    $http({

                        method: "POST",

                        url:
                            "../api/Retail/RVProducts",

                        params: {

                            Action: "GET",
                            PCId: 1,
                            PId: 1,
                            PStatus: "Active"

                        }

                    })
                    .then(function (response) {

                        console.log(
                            "RVProducts API Response:",
                            response.data
                        );


                        var data =
                            response.data.Table;

                        var products = [];


                        /* =================================================
                           CASE 1 — ARRAY
                           ================================================= */

                        if (Array.isArray(data)) {

                            products = data;

                        }


                            /* =================================================
                               CASE 2 — SQL SERVER JSON
                               ================================================= */

                        else if (
                            data &&
                            data[
                                "JSON_F52E2B61-18A1-11d1-B105-00805F49916B"
                        ]
                        ) {

                            var jsonData =
                                data[
                                    "JSON_F52E2B61-18A1-11d1-B105-00805F49916B"
                            ];


                            console.log(
                                "JSON STRING:",
                                jsonData
                            );


                            try {

                                products =
                                    JSON.parse(
                                        jsonData
                                    );

                            }
                            catch (e) {

                                console.error(
                                    "JSON Parse Error:",
                                    e
                                );

                                products = [];

                            }

                        }


                            /* =================================================
                               CASE 3 — { data: [] }
                               ================================================= */

                        else if (
                            data &&
                            Array.isArray(data.data)
                        ) {

                            products =
                                data.data;

                        }


                            /* =================================================
                               CASE 4 — { result: [] }
                               ================================================= */

                        else if (
                            data &&
                            Array.isArray(data.result)
                        ) {

                            products =
                                data.result;

                        }


                            /* =================================================
                               CASE 5 — JSON STRING
                               ================================================= */

                        else if (
                            typeof data === "string"
                        ) {

                            try {

                                products =
                                    JSON.parse(data);

                            }
                            catch (e) {

                                console.error(
                                    "String JSON Parse Error:",
                                    e
                                );

                                products = [];

                            }

                        }


                        /* =================================================
                           VALIDATE ARRAY
                           ================================================= */

                        if (!Array.isArray(products)) {

                            console.error(
                                "RVProducts response is not an array:",
                                products
                            );

                            products = [];

                        }


                        console.log(
                            "FINAL PRODUCTS ARRAY:",
                            products
                        );


                        $scope.ProductList =
                            products;


                        /* =================================================
                           CONVERT API PRODUCTS TO BAG
                           ================================================= */

                        var cartItems =
                            products.map(function (p) {

                                /*
                                 * IMPORTANT:
                                 *
                                 * Change p.GST below if your
                                 * actual API column has another
                                 * name such as GSTPer.
                                 */

                                var gstRate =
                                    parseFloat(
                                        p.GST
                                    );


                                if (isNaN(gstRate)) {

                                    gstRate = 0;

                                }


                                var item = {

                                    id:
                                        p.SKU || "",

                                    name:
                                        p.PName || "",

                                    rate:
                                        parseFloat(
                                            p.DP
                                        ) || 0,

                                    gstRate:
                                        gstRate,

                                    qty: 1,

                                    image:
                                        p.BigImg || ""

                                };


                                console.log(
                                    "PRODUCT WITH GST:",
                                    item
                                );


                                return item;

                            });


                        console.log(
                            "FINAL CART ITEMS:",
                            cartItems
                        );


                        /* =================================================
                           SAVE CART
                           ================================================= */

                        window.BV.setBag(
                            cartItems
                        );


                        /* =================================================
                           RELOAD CART
                           ================================================= */

                        $scope.LoadCart();


                        /* =================================================
                           REFRESH SUMMARY
                           ================================================= */

                        window.BV.paintSummary(
                            cartItems
                        );

                    })
                    .catch(function (error) {

                        console.error(
                            "RVProducts API Error:",
                            error
                        );

                        $scope.ProductList = [];

                    });

                };


                /* =================================================
                   LOAD SHOPPING CART
                   ================================================= */

                $scope.LoadCart = function () {

                    $scope.ItemList =
                        window.BV.bag();


                    $scope.Totals =
                        window.BV.totals(
                            $scope.ItemList
                        );

                };


                /* =================================================
                   INCREASE QUANTITY
                   ================================================= */

                $scope.IncreaseQty = function (item) {

                    item.qty =
                        parseInt(
                            item.qty || 1,
                            10
                        ) + 1;


                    window.BV.updateQty(
                        item.id,
                        item.qty
                    );


                    $scope.LoadCart();

                };


                /* =================================================
                   DECREASE QUANTITY
                   ================================================= */

                $scope.DecreaseQty = function (item) {

                    item.qty =
                        parseInt(
                            item.qty || 1,
                            10
                        ) - 1;


                    if (item.qty < 1) {

                        item.qty = 1;

                    }


                    window.BV.updateQty(
                        item.id,
                        item.qty
                    );


                    $scope.LoadCart();

                };


                /* =================================================
                   REMOVE ITEM
                   ================================================= */

                $scope.RemoveItem = function (item) {

                    window.BV.removeFromBag(
                        item.id
                    );


                    $scope.LoadCart();

                };


                /* =================================================
                   LINE AMOUNT
                   ================================================= */

                $scope.LineAmount = function (item) {

                    return window.BV.lineAmount(
                        item
                    );

                };


                /* =================================================
                   LINE GST
                   ================================================= */

                $scope.LineGST = function (item) {

                    return window.BV.lineGST(
                        item
                    );

                };


                /* =================================================
                   PAGE LOAD
                   ================================================= */

                console.log(
                    "ProductController loaded"
                );


                $scope.GetProducts();

                $scope.LoadCart();

            }
        ]);


        /* ============================================================
           ANGULAR BOOTSTRAP
           ============================================================ */

        var alreadyBootstrapped =
            document.documentElement.hasAttribute(
                "ng-app"
            ) ||
            document.body.hasAttribute(
                "ng-app"
            );


        if (!alreadyBootstrapped) {

            angular.element(document).ready(
                function () {

                    try {

                        angular.bootstrap(
                            document,
                            ["BravisshApp"]
                        );


                        console.log(
                            "AngularJS application bootstrapped."
                        );

                    }
                    catch (e) {

                        console.error(
                            "AngularJS bootstrap error:",
                            e
                        );

                    }

                }
            );

        }

    }


    /* ============================================================
       START ANGULARJS
       ============================================================ */

    loadAngularJS(function () {

        initAngularJS();

    });


    /* ============================================================
       BRAVISSH CHECKOUT OBJECT
       ============================================================ */

    window.BV = (function () {

        var HOLD_MINUTES = 15;


        /* ========================================================
           SESSION STORAGE
           ======================================================== */

        function read(key, fallback) {

            try {

                var v =
                    sessionStorage.getItem(key);


                return v
                    ? JSON.parse(v)
                    : fallback;

            }
            catch (e) {

                console.error(
                    "Session read error:",
                    e
                );

                return fallback;

            }

        }


        function write(key, val) {

            try {

                sessionStorage.setItem(
                    key,
                    JSON.stringify(val)
                );

            }
            catch (e) {

                console.error(
                    "SessionStorage error:",
                    e
                );

            }

        }


        /* ========================================================
           CURRENCY
           ======================================================== */

        function inr(n) {

            return '\u20B9 ' +
                Math.round(
                    parseFloat(n) || 0
                ).toLocaleString(
                    'en-IN'
                );

        }


        /* ========================================================
           BAG
           ======================================================== */

        function bag() {

            return read(
                'bvBag',
                []
            ) || [];

        }


        function setBag(b) {

            write(
                'bvBag',
                b
            );

        }


        /* ========================================================
           ADD TO BAG
           ======================================================== */

        function addToBag(product) {

            var b = bag();

            var existing = null;


            for (
                var i = 0;
                i < b.length;
                i++
            ) {

                if (
                    b[i].id ===
                    product.id
                ) {

                    existing =
                        b[i];

                    break;

                }

            }


            if (existing) {

                existing.qty =
                    parseInt(
                        existing.qty || 1,
                        10
                    ) + 1;

            }
            else {

                product.qty = 1;

                b.push(product);

            }


            setBag(b);

            paintSummary(b);

            refreshAngularCart();

        }


        /* ========================================================
           REMOVE FROM BAG
           ======================================================== */

        function removeFromBag(id) {

            var b = bag();


            b = b.filter(
                function (item) {

                    return item.id !== id;

                }
            );


            setBag(b);

            paintSummary(b);

            refreshAngularCart();

        }


        /* ========================================================
           UPDATE QUANTITY
           ======================================================== */

        function updateQty(id, qty) {

            var b = bag();


            b.forEach(
                function (item) {

                    if (
                        item.id === id
                    ) {

                        item.qty =
                            Math.max(
                                1,
                                parseInt(
                                    qty || 1,
                                    10
                                )
                            );

                    }

                }
            );


            setBag(b);

            paintSummary(b);

            refreshAngularCart();

        }


        /* ========================================================
           TOTALS — PRODUCT-SPECIFIC GST
           ======================================================== */

        function totals(b) {

            b = b || bag();


            var sub = 0;

            var gst = 0;


            b.forEach(
                function (l) {

                    var rate =
                        parseFloat(
                            l.rate
                        ) || 0;


                    var qty =
                        parseInt(
                            l.qty || 1,
                            10
                        );


                    var itemSubtotal =
                        rate * qty;


                    /*
                     * EACH PRODUCT HAS ITS OWN GST RATE
                     */

                    var gstRate =
                        parseFloat(
                            l.gstRate
                        );


                    if (isNaN(gstRate)) {

                        gstRate = 0;

                    }


                    var itemGST =
                        itemSubtotal *
                        gstRate /
                        100;


                    sub +=
                        itemSubtotal;


                    gst +=
                        itemGST;

                }
            );


            return {

                sub:
                    sub,

                gst:
                    gst,

                total:
                    sub + gst,

                count:
                    b.length

            };

        }


        /* ========================================================
           LINE AMOUNT
           ======================================================== */

        function lineAmount(l) {

            return (
                parseFloat(
                    l.rate
                ) || 0
            ) *
            (
                parseInt(
                    l.qty || 1,
                    10
                )
            );

        }


        /* ========================================================
           LINE GST
           ======================================================== */

        function lineGST(l) {

            var amount =
                lineAmount(l);


            var gstRate =
                parseFloat(
                    l.gstRate
                );


            if (isNaN(gstRate)) {

                gstRate = 0;

            }


            return (
                amount *
                gstRate /
                100
            );

        }


        /* ========================================================
           PAINT SUMMARY
           ======================================================== */

        function paintSummary(b) {

            b = b || bag();


            var t =
                totals(b);


            var set =
                function (sel, text) {

                    Array.prototype.forEach.call(

                        document.querySelectorAll(
                            sel
                        ),

                        function (el) {

                            el.textContent =
                                text;

                        }

                    );

                };


            /* ====================================================
               SUBTOTAL
               ==================================================== */

            set(
                '[data-subtotal]',
                inr(t.sub)
            );


            /* ====================================================
               GST
               ==================================================== */

            /*
             * Do NOT use:
             *
             * GST (t.gstRate%)
             *
             * because every product can have
             * a different GST rate.
             */

            set(
                '[data-gst-label]',
                'GST'
            );


            set(
                '[data-gst]',
                inr(t.gst)
            );


            /* ====================================================
               TOTAL
               ==================================================== */

            set(
                '[data-total]',
                inr(t.total)
            );


            /* ====================================================
               CART COUNT
               ==================================================== */

            set(
                '[data-cart-count]',
                String(t.count)
            );


            /* ====================================================
               PAYMENT AMOUNT
               ==================================================== */

            Array.prototype.forEach.call(

                document.querySelectorAll(
                    '[data-pay-amount]'
                ),

                function (el) {

                    el.textContent =
                        'Pay ' +
                        inr(t.total);

                }

            );


            /* ====================================================
               ORDER LINES
               ==================================================== */

            var box =
                document.querySelector(
                    '[data-order-lines]'
                );


            if (box) {

                box.innerHTML =

                    b.map(
                        function (l) {

                            var amount =
                                lineAmount(l);


                            var gst =
                                lineGST(l);


                            var gstRate =
                                parseFloat(
                                    l.gstRate
                                );


                            if (
                                isNaN(
                                    gstRate
                                )
                            ) {

                                gstRate = 0;

                            }


                            var finalAmount =
                                amount + gst;


                            return (

                                '<div class="summary-row">' +

                                '<span>' +

                                (
                                    l.name ||
                                    ''
                                ) +

                                ' ×' +

                                (
                                    l.qty ||
                                    1
                                ) +

                                '<small style="display:block;">' +

                                'GST ' +

                                gstRate +

                                '%' +

                                '</small>' +

                                '</span>' +

                                '<span class="v">' +

                                inr(
                                    finalAmount
                                ) +

                                '</span>' +

                                '</div>'

                            );

                        }
                    ).join('') ||


                    '<p class="muted mb-0">' +

                    'Nothing in the bag yet.' +

                    '</p>';

            }


            return t;

        }


        /* ========================================================
           REFRESH ANGULAR CART
           ======================================================== */

        function refreshAngularCart() {

            if (!window.angular) {

                return;

            }


            var element =
                document.querySelector(
                    '[ng-controller="ProductController"]'
                );


            if (!element) {

                return;

            }


            try {

                var scope =
                    angular.element(
                        element
                    ).scope();


                if (scope) {

                    scope.ItemList =
                        bag();


                    scope.Totals =
                        totals(
                            scope.ItemList
                        );


                    scope.$applyAsync();

                }

            }
            catch (e) {

                console.log(
                    "Angular cart refresh:",
                    e
                );

            }

        }


        /* ========================================================
           RATE HOLD
           ======================================================== */

        function hold(onExpire) {

            var badge =
                document.querySelector(
                    '[data-hold]'
                );


            if (!badge) {

                return;

            }


            var until =
                read(
                    'bvHoldUntil',
                    null
                );


            if (
                !until ||
                until < Date.now()
            ) {

                until =
                    Date.now() +
                    HOLD_MINUTES *
                    60000;


                write(
                    'bvHoldUntil',
                    until
                );

            }


            function tick() {

                var left =
                    Math.max(
                        0,
                        Math.round(
                            (
                                until -
                                Date.now()
                            ) /
                            1000
                        )
                    );


                badge.textContent =

                    String(
                        Math.floor(
                            left / 60
                        )
                    ).padStart(
                        2,
                        '0'
                    ) +

                    ':' +

                    String(
                        left % 60
                    ).padStart(
                        2,
                        '0'
                    );


                if (left === 0) {

                    clearInterval(timer);


                    var wrap =
                        badge.closest(
                            '.hold-badge'
                        );


                    if (wrap) {

                        wrap.classList.add(
                            'expired'
                        );

                    }


                    if (onExpire) {

                        onExpire();

                    }

                }

            }


            var timer =
                setInterval(
                    tick,
                    1000
                );


            tick();

        }


        function holdExpired() {

            var until =
                read(
                    'bvHoldUntil',
                    null
                );


            return !!until &&
                until <= Date.now();

        }


        function refreshHold() {

            write(
                'bvHoldUntil',

                Date.now() +
                HOLD_MINUTES *
                60000

            );

        }


        /* ========================================================
           PUBLIC BV METHODS
           ======================================================== */

        return {

            inr:
                inr,

            bag:
                bag,

            setBag:
                setBag,

            addToBag:
                addToBag,

            removeFromBag:
                removeFromBag,

            updateQty:
                updateQty,

            totals:
                totals,

            lineAmount:
                lineAmount,

            lineGST:
                lineGST,

            paintSummary:
                paintSummary,

            refreshAngularCart:
                refreshAngularCart,

            hold:
                hold,

            holdExpired:
                holdExpired,

            refreshHold:
                refreshHold,


            /* ====================================================
               DELIVERY
               ==================================================== */

            delivery:
                function () {

                    return read(
                        'bvDelivery',
                        {}
                    );

                },


            setDelivery:
                function (d) {

                    write(
                        'bvDelivery',
                        d
                    );

                },


            /* ====================================================
               PAYMENT METHOD
               ==================================================== */

            method:
                function () {

                    return read(
                        'bvMethod',
                        'UPI'
                    );

                },


            setMethod:
                function (m) {

                    write(
                        'bvMethod',
                        m
                    );

                },


            /* ====================================================
               ORDER
               ==================================================== */

            order:
                function () {

                    return read(
                        'bvOrder',
                        null
                    );

                },


            setOrder:
                function (o) {

                    write(
                        'bvOrder',
                        o
                    );

                }

        };

    })();

})();

/* ============================================================
   SAVE ORDER AFTER RAZORPAY PAYMENT
   ============================================================ */

function saveOrder(orderData, callback) {

    console.log(
        "Saving Razorpay Order:",
        orderData
    );


    if (!orderData) {

        console.error(
            "Order data is missing."
        );


        if (typeof callback === "function") {

            callback({
                success: false,
                message: "Order data is missing."
            });

        }

        return;
    }


    var apiUrl =
        "../api/Retail/RVOrder";


    fetch(apiUrl, {

        method: "POST",

        headers: {

            "Content-Type":
                "application/json"

        },

        body:
            JSON.stringify(
                orderData
            )

    })
    .then(function (response) {

        console.log(
            "RVOrder HTTP Status:",
            response.status
        );


        return response.text();

    })
    .then(function (text) {

        console.log(
            "RVOrder API Response:",
            text
        );


        var result;


        try {

            result =
                JSON.parse(text);

        }
        catch (e) {

            console.error(
                "RVOrder response is not valid JSON:",
                text
            );


            if (
                typeof callback ===
                "function"
            ) {

                callback({

                    success: false,

                    message:
                        "Invalid response from RVOrder API.",

                    response:
                        text

                });

            }

            return;

        }


        /*
         * HANDLE DIFFERENT API RESPONSE FORMATS
         */

        var success =
            result.success === true ||
            result.Success === true;


        /*
         * SOME EXISTING APIs RETURN
         *
         * Res = "Success"
         *
         * OR
         *
         * status = true
         */

        if (
            result.Res &&
            String(result.Res)
                .toLowerCase() ===
            "success"
        ) {

            success = true;

        }


        if (
            result.status === true ||
            result.Status === true
        ) {

            success = true;

        }


        var message =
            result.message ||
            result.Message ||
            result.Msg ||
            (
                success
                    ? "Order saved successfully."
                    : "Order save failed."
            );


        if (
            typeof callback ===
            "function"
        ) {

            callback({

                success:
                    success,

                message:
                    message,

                data:
                    result

            });

        }

    })
    .catch(function (error) {

        console.error(
            "RVOrder API Error:",
            error
        );


        if (
            typeof callback ===
            "function"
        ) {

            callback({

                success: false,

                message:
                    error.message ||
                    "Unable to save order."

            });

        }

    });

}