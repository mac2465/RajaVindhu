'use strict';

var app = angular.module('AdminApp', ['ngRoute']);

//------------------------------------
// Common Functions
//------------------------------------

function isUndefinedOrNull(val) {
    return (angular.isUndefined(val) || val === null) ? '' : val;
}

function makeid() {
    var text = "";
    var possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

    for (var i = 0; i < 40; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }

    return text;
}

function makeUniqNo(length) {
    var text = "";
    var numbers = "0123456789";

    for (var i = 0; i < length; i++) {
        text += numbers.charAt(Math.floor(Math.random() * numbers.length));
    }

    return text;
}

//------------------------------------
// Encryption
//------------------------------------

function EncriptInfo(encinfo) {

    if (typeof CryptoJS === "undefined") {
        console.error("CryptoJS library is not loaded.");
        return "";
    }

    var key = CryptoJS.enc.Utf8.parse('Retail_RajaVndu_15082025');
    var iv = CryptoJS.enc.Utf8.parse('ASSS221120162211');

    return CryptoJS.AES.encrypt(
        CryptoJS.enc.Utf8.parse(encinfo),
        key,
        {
            keySize: 128 / 8,
            iv: iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        }
    ).toString();
}

//------------------------------------
// Run Block
//------------------------------------

app.run(function ($rootScope, $location, $route) {

    $rootScope.reloadIfSame = function (path) {

        if ($location.path() === path) {

            if ($route) {
                $route.reload();
            }

        } else {

            $location.path(path);

        }

    };

});

//------------------------------------
// Shared Data Service
//------------------------------------

app.service('dataService', function () {

    this.StateId = 0;
    this.DistrictId = 0;
    this.UserId = 0;
    this.PlanId = 0;
    this.MemberId = 0;

    this.setStateId = function (id) {
        this.StateId = id;
    };

    this.getStateId = function () {
        return this.StateId;
    };

});

app.config(function ($routeProvider) {

    $routeProvider

        .when("/dashboard", {
            templateUrl: "Dashboard.html",
            title: "Dashboard"
        })

        .when("/customerreport", {
            templateUrl: "CustomerReport.html",
            title: "Customers"
        })

        .when("/paymentreport", {
            templateUrl: "PaymentReport.html",
            title: "Payments"
        })

        .when("/salesreport", {
            templateUrl: "SalesReport.html",
            title: "Sales Report"
        })

        .when("/quicklogin", {
            templateUrl: "QuickLogin.html",
            title: "Quick Login"
        })

        .when("/reports", {
            templateUrl: "Views/Reports.html",
            title: "Reports"
        })

        .when("/settings", {
            templateUrl: "Settings.html",
            title: "Settings"
        })

        .when("/products", {
            templateUrl: "Products.html",
            title: "Products"
        })
        .when("/wh-list", {
            templateUrl: "WHList.html",
            title: "Warehouse List"
        })
        .when("/stock-inward", {
            templateUrl: "StockInward.html",
            title: "Stock Inward"
        })
        .when("/stock-adjustment", {
            templateUrl: "StockAdjustment.html",
            title: "Stock Adjustment"
        })
        .when("/stock-level", {
            templateUrl: "StockLevel.html",
            title: "Stock Level"
        })
        .when("/stock-movementrpt", {
            templateUrl: "StockMovementRpt.html",
            title: "Stock Movement Report"
        })
        .otherwise({
            redirectTo: "/dashboard"
        });

});


app.controller("AdminLoginController", function ($http, $scope, $window) {

    $scope.currentYear = new Date().getFullYear();

    $scope.txtUsername = "";
    $scope.txtPassword = "";

    $scope.showPassword = false;
    $scope.rememberMe = false;

    $scope.loginError = "";
    $scope.loading = false;


    $scope.fAdminLogin = function () {

        $scope.loginError = "";

        if (!$scope.txtUsername) {

            $scope.loginError =
                "Please enter username or email.";

            return;
        }

        if (!$scope.txtPassword) {

            $scope.loginError =
                "Please enter password.";

            return;
        }


        $scope.loading = true;


        // Replace with Web API call
        setTimeout(function () {

            $scope.$apply(function () {

                /*
                Example successful login

                if ($scope.txtUsername == "admin" &&
                    $scope.txtPassword == "admin123") {

                    sessionStorage.setItem(
                        "RajavindhuAdmin",
                        "true"
                    );

                    $window.location.href =
                        "AdminDashboard.html";

                } else {

                    $scope.loginError =
                        "Invalid username or password.";

                }
                */

                $scope.loader = true;
                $http({
                    method: 'GET',
                    url: "../api/Login/CheckLogin",
                    params: { Action: 'Check_AdminUserID', Item: 0, username: $scope.txtUsername, password: $scope.txtPassword }
                })
                    .then(function (logindata) {
                        $scope.AdminLogin = logindata.data[0];
                        if ($scope.AdminLogin.Result == "Success") {
                            $scope.uid = $scope.AdminLogin.SCRegid
                            //$scope.Userinfo();
                            $scope.Login();
                        }
                        else {
                            alert($scope.AdminLogin.Result);
                            $scope.loader = false;
                        }
                    })
                    .catch(function (response) {

                        $scope.loader = false;
                        alert(response.Message);
                    });

                $scope.loading = false;

            });

        }, 1000);

    };


    $scope.fForgotPassword = function () {

        $window.location.href =
            "ForgotPassword.html";

    };

    $scope.loader = false;

    $scope.Checkuser = function () {

        if (isUndefinedOrNull($scope.username) == '') {
            alert('Please Enter Username');
            return false;
        }
        if (isUndefinedOrNull($scope.password) == '') {
            alert('Please Enter Password');
            return false;
        }

        $scope.loader = true;
        $http({
            method: 'GET',
            url: "../api/Login/CheckLogin",
            params: { Action: 'Check_AdminUserID', Item: 0, username: $scope.username, password: $scope.password }
        })
            .then(function (logindata) {
                $scope.AdminLogin = logindata.data[0];
                if ($scope.AdminLogin.Result == "Success") {
                    $scope.uid = $scope.AdminLogin.SCRegid
                    //$scope.Userinfo();
                    $scope.Login();
                }
                else {
                    alert($scope.AdminLogin.Result);
                    $scope.loader = false;
                }
            })
            .catch(function (response) {

                $scope.loader = false;
                alert(response.Message);
            });
    };


    $scope.Userinfo = function () {

        $http({
            method: 'POST',
            url: "../api/Retail/GCOTP",
            params: { action: 'Admininfo', Mobile: '0', RegId: $scope.uid, SessId: '123', OTPNo: 4 }

        }).then(function mySuccess(data) {

            if (data != "") {


                $scope.meminfo = data.data.Table;

                $scope.regid = $scope.meminfo[0].regid;
                $scope.Mobile = $scope.meminfo[0].mobile;


                $scope.sendOTP();

            }
            else {
                $scope.ListofImages = "";
            }
        });

    }


    $scope.sendOTP = function () {

        $http({
            method: 'POST',
            url: "../api/Retail/GCOTP",
            params: { action: 'Send Login_India OTP', Mobile: $scope.Mobile, RegId: $scope.uid, SessId: 'Login', OTPNo: 4 }

        }).then(function mySuccess(data) {

            if (data != "") {

                // $scope.FactSheet = JSON.parse(Response[0]).JsonData;
                $scope.ListofImages = data;
                // alert(JSON.stringify($scope.ListofImages.data[0].ImgName));
                $scope.sendotp = false;
                $scope.pwd = true;
            }
            else {
                $scope.ListofImages = "";
            }
        });

    }


    $scope.verifyOTP = function () {
        if (isUndefinedOrNull($scope.username) == '') {
            alert('Please Enter Distributer ID');
            return false;
        }
        if (isUndefinedOrNull($scope.password) == '') {
            alert('Please Enter Password');
            return false;
        }

        if (isUndefinedOrNull($scope.login.otp) == '') {
            alert('Please Enter OTP');
            return false;
        }

        $http({
            method: 'POST',
            url: "../api/Retail/GCOTP",
            params: { action: 'Validate Login_India OTP', Mobile: $scope.Mobile, RegId: $scope.uid, SessId: 'Login', OTPNo: $scope.login.otp }

        }).then(function mySuccess(data) {

            if (data != "") {

                $scope.response = data.data.Table;
                if ($scope.response[0].Result == 'Success') {
                    // alert($scope.response[0].Result);
                    $scope.Login();
                    // $scope.complaint = true;
                    // $scope.otp = false;
                } else {
                    alert("Please enter the valid OTP");
                }

            }
            else {
                $scope.ListofImages = "";
            }
        });

    }

    $scope.Login = function () {
        $scope.loader = true;
        $http({
            method: 'GET',
            url: "../api/Login/CheckLogin",
            params: { Action: 'Login_Admin', Item: 0, username: $scope.txtUsername, password: $scope.txtPassword }
        })
            .then(function (logindata) {
                console.log(logindata)

                $scope.AdminLogin = logindata.data[0];
                console.log($scope.AdminLogin.SCRegid);


                if ($scope.AdminLogin.Result == "Success") {

                    sessionStorage.setItem("Admin_User", $scope.txtUsername);
                    sessionStorage.setItem("Admin_Uid", $scope.AdminLogin.SCRegid);
                    //var ValueParams = {};
                    //ValueParams.value = $scope.AdminLogin.Uid;
                    //var reqsenderrormsg = {
                    //    method: 'POST',
                    //    url: "../api/Common/DecryptValue",
                    //    data: { Info: JSON.stringify(ValueParams) }
                    //};
                    //$http(reqsenderrormsg)
                    //console.log(reqsenderrormsg)
                    //    .then(function (val) {
                    //        alert('209 : ' + val);
                    //        if (isUndefinedOrNull(val) != "" || isUndefinedOrNull(val) != null) {
                    //            sessionStorage.setItem("Uid", $scope.AdminLogin.Uid);
                    //            sessionStorage.setItem("Admin", $scope.AdminLogin.Username);
                    //            $scope.SessionsInOut(val);
                    //        }
                    //    });

                    var ValueParams = {
                        value: $scope.AdminLogin.Uid
                    };

                    var req = {
                        method: 'POST',
                        url: "../api/Common/DecryptValue",
                        data: {
                            Info: JSON.stringify(ValueParams)
                        }
                    };

                    $http(req).then(function (response) {
                        console.log("Decrypted:", response.data);
                        if (isUndefinedOrNull(response.data) != "" || isUndefinedOrNull(response.data) != null) {
                            sessionStorage.setItem("Uid", $scope.AdminLogin.Uid);
                            sessionStorage.setItem("Admin", $scope.AdminLogin.Username);
                            $scope.SessionsInOut(response.data);
                        }
                    }, function (error) {
                        console.error("Decryption error:", error);
                    });

                }
                else {
                    alert('218 : ' + $scope.AdminLogin.Result);
                    $scope.loader = false;
                }
            })
        //.catch(function (response) {

        //    $scope.loader = false;
        //    alert('225 : '+response);
        //});
    };
    $scope.SessionsInOut = function (val) {

        $scope.UserLoginparams = {};
        $scope.UserLoginparams.action = 'In';
        $scope.UserLoginparams.loginid = val;
        $scope.UserLoginparams.usertype = 'Admin';
        $scope.UserLoginparams.sesid = makeid();

        $http({
            method: 'POST',
            url: '../api/Login/SessionsInOut',
            headers: { 'Content-Type': 'application/json' },
            data: { Info: EncriptInfo(JSON.stringify($scope.UserLoginparams)) }
        })
            .then(function (Response) {
                console.log(Response);
                sessionStorage.setItem("Sesid", Response.data[0].result);
                window.location = "Master.html";
            })
            .catch(function (response) {
                console.log(response);
                $scope.loader = false;
                alert(response.Message);
            });
    };

});

app.controller("SalesReportController", function ($http, $scope, $window, $rootScope) {

    $scope.Search = {};

    $scope.SalesReport = [];

    $scope.Report = {
        TotalOrders: 0,
        TotalCustomers: 0,
        TotalQty: 0,
        TotalAmount: 0
    };

    $scope.GetSalesReport = function () {

        $http({
            method: "POST",
            url: "../api/Retail/RVRepurchaseReport",
            params: {
                Action: $scope.Action,
                FromDate: $scope.FromDate,
                ToDate: $scope.ToDate,
                InvNo: $scope.InvNo,
                OrdNo: $scope.OrdNo,
                Name: $scope.Name,
                Mobile: $scope.Mobile,
                Email: $scope.Email,
                PinCode: $scope.PinCode,
                SKU: $scope.SKU,
                MOP: $scope.MOP,
                Status: $scope.Status
            }
        }).then(function mySuccess(response) {
            $scope.loader = false;
            $scope.SalesReport = response.data.Table;
            $scope.Summary = response.data.Table1;
        }, function myError(response) {
            $scope.PrdDet = response.statusText;
        });

    };

    $scope.fLoad = function () {
        $scope.Action = 'ToDay';
        $scope.FromDate = '1900-01-01';
        $scope.ToDate = '3333-01-01';
        $scope.InvNo = '0';
        $scope.OrdNo = '0';
        $scope.Name = '0';
        $scope.Mobile = '0';
        $scope.Email = '0';
        $scope.PinCode = '0';
        $scope.SKU = '0';
        $scope.MOP = '0';
        $scope.Status = '0';
        $scope.GetSalesReport();
    }
    $scope.fLoad();
    function FilterByExactDate(data, dateValue) {

        var selectedDate = new Date(dateValue);

        return data.filter(function (item) {

            var itemDate = new Date(item.CreatedDate);

            return itemDate.getDate() === selectedDate.getDate() &&
                   itemDate.getMonth() === selectedDate.getMonth() &&
                   itemDate.getFullYear() === selectedDate.getFullYear();

        });
    }

    function getValue(value) {
        return value == null ? '0' : value;
    }

    function getDateValue(value) {
        return FilterByExactDate($scope.ProductList, value == null ? '' : value);
    }

    $scope.GetSelectedDate = function () {

        if (!$scope.SelectedDate) return;

        var date = $scope.SelectedDate;

        var exactDate =
            date.getFullYear() + '-' +
            String(date.getMonth() + 1).padStart(2, '0') + '-' +
            String(date.getDate()).padStart(2, '0');

        console.log(exactDate);

    };

    function GetExactDate(inputDate) {

        if (!inputDate) return "";

        var date = new Date(inputDate);

        var year = date.getFullYear();
        var month = String(date.getMonth() + 1).padStart(2, '0');
        var day = String(date.getDate()).padStart(2, '0');

        return year + '-' + month + '-' + day;
    }

    $scope.fSearch = function () {
        $scope.Action = 'Search';

        //var frmdt = new Date($scope.txtFromDate);
        //var FromDate = frmdt.toISOString().split('T')[0];
        //var todt = new Date($scope.txtToDate);
        //var ToDate = todt.toISOString().split('T')[0];

        $scope.FromDate = GetExactDate($scope.txtFromDate);
        $scope.ToDate = GetExactDate($scope.txtToDate);
        $scope.InvNo = getValue($scope.txtInvNo);
        $scope.OrdNo = getValue($scope.txtOrdNo);
        $scope.Name = getValue($scope.txtName);
        $scope.Mobile = getValue($scope.txtMobile);
        $scope.Email = getValue($scope.txtEmail);
        $scope.PinCode = getValue($scope.txtPinCode);
        $scope.SKU = getValue($scope.txtSKU);
        $scope.MOP = getValue($scope.txtMOP);
        $scope.Status = getValue($scope.txtStatus);
        $scope.GetSalesReport();
    }
});

app.controller("CustomerReportController", function ($http, $scope, $window, $rootScope) {

    $scope.CustomerList = [];

    function GetExactDate(inputDate) {

        if (!inputDate) return "";

        var date = new Date(inputDate);

        var year = date.getFullYear();
        var month = String(date.getMonth() + 1).padStart(2, '0');
        var day = String(date.getDate()).padStart(2, '0');

        return year + '-' + month + '-' + day;
    }

    $scope.GetCustomers = function () {
        /*
        var obj = {
            FromDate: GetExactDate($scope.txtFromDate) || "",
            ToDate: GetExactDate($scope.txtToDate) || "",
            CustomerId: $scope.txtCustomerId || "",
            Name: $scope.txtName || "",
            Mobile: $scope.txtMobile || "",
            Email: $scope.txtEmail || "",
            Pincode: $scope.txtPincode || "",
            City: $scope.txtCity || "",
            State: $scope.txtState || "",
            Status: $scope.txtStatus || ""
        };

        $http.post("../api/Retail/GetCustomers", obj)
        .then(function (response) {

            $scope.CustomerList = response.data;

        });
        */

        $http({
            method: "POST",
            url: "../api/Retail/GetCustomers",
            params: {
                FromDate: GetExactDate($scope.txtFromDate == "" ? "2026-01-01" : $scope.txtFromDate) || "2026-01-01",
                ToDate: GetExactDate($scope.txtToDate == "" ? "3333-12-25" : $scope.txtToDate) || "3333-12-25",
                CustomerId: $scope.txtCustomerId || "0",
                Name: $scope.txtName || "0",
                Mobile: $scope.txtMobile || "0",
                Email: $scope.txtEmail || "0",
                Pincode: $scope.txtPincode || "0",
                City: $scope.txtCity || "0",
                State: $scope.txtState || "0",
                Status: "0"
            }
        }).then(function mySuccess(response) {
            console.log(response.data);
            $scope.loader = false;
            var res = response.data;
            $scope.CustomerList = res.Table;
        }, function myError(response) {
            $scope.PrdDet = response.statusText;
        });


    };

    $scope.Clear = function () {

        $scope.txtFromDate = "";
        $scope.txtToDate = "";
        $scope.txtCustomerId = "";
        $scope.txtName = "";
        $scope.txtMobile = "";
        $scope.txtEmail = "";
        $scope.txtPincode = "";
        $scope.txtCity = "";
        $scope.txtState = "";
        $scope.txtStatus = "";

        $scope.CustomerList = [];

    };
});

app.controller("ProductsController", function ($http, $scope, $window, $rootScope) {

    $scope.Products = [];


    $scope.GetCustomers = function () {

        $http({
            method: "POST",
            url: "../api/Retail/RVProducts",
            params: {
                Action: "List",
                PCId: "0",
                PId: "0",
                PStatus: "0"
            }
        }).then(function mySuccess(response) {
            console.log(response.data);
            $scope.loader = false;
            var res = response.data;
            $scope.PrdcList = res.Table;
        }, function myError(response) {
            $scope.PrdDet = response.statusText;
        });


    };

    $scope.Clear = function () {

        $scope.txtFromDate = "";
        $scope.txtToDate = "";
        $scope.txtCustomerId = "";
        $scope.txtName = "";
        $scope.txtMobile = "";
        $scope.txtEmail = "";
        $scope.txtPincode = "";
        $scope.txtCity = "";
        $scope.txtState = "";
        $scope.txtStatus = "";

        $scope.CustomerList = [];

    };
});

app.controller("WarehouseListReportController", function ($http, $scope, $window, $rootScope) {

    $scope.WarehouseReport = [];

    function GetExactDate(inputDate) {

        if (!inputDate) return "";

        var date = new Date(inputDate);

        var year = date.getFullYear();
        var month = String(date.getMonth() + 1).padStart(2, '0');
        var day = String(date.getDate()).padStart(2, '0');

        return year + '-' + month + '-' + day;
    }

    $scope.GetList = function () {

        $http({
            method: "POST",
            url: "../api/Retail/GetWHList",
            params: {
                Action: "List"
            }
        }).then(function mySuccess(response) {
            console.log(response.data);
            $scope.loader = false;
            var res = response.data;
            $scope.WarehouseReport = res.Table;
        }, function myError(response) {
            $scope.PrdDet = response.statusText;
        });


    };

    $scope.Clear = function () {

        $scope.WarehouseReport = [];

    };
    $scope.GetList();
});

app.controller("StockInwardController", function ($http, $scope, $window, $rootScope, $route) {

    $scope.WarehouseReport = [];

    function GetExactDate(inputDate) {

        if (!inputDate) return "";

        var date = new Date(inputDate);

        var year = date.getFullYear();
        var month = String(date.getMonth() + 1).padStart(2, '0');
        var day = String(date.getDate()).padStart(2, '0');

        return year + '-' + month + '-' + day;
    }

    $scope.GetList = function () {

        $scope.txtFCode = "0";
        $scope.txtSKU = "0";
        $scope.txtQty = "0";
        $scope.txtRefNo = "0";
        $scope.txtRemarks = "0";
        $scope.SessId = "0";
        $scope.SessUser = "0";

        $http({
            method: "POST",
            url: "../api/Retail/RVStockInward",
            params: {
                Action: "New Inward",
                FCode: $scope.txtFCode,
                SKU: $scope.txtSKU,
                Qty: $scope.txtQty,
                RefNo: $scope.txtRefNo,
                Remarks: $scope.txtRemarks,
                SessId: $scope.SessId,
                SessUser: $scope.SessUser
            }
        }).then(function mySuccess(response) {
            console.log(response.data);
            $scope.loader = false;
            var res = response.data;
            $scope.InwardNo = res.Table[0].RefNo;
            $scope.InwardDate = res.Table[0].RefDate;
            $scope.WHList = res.Table1;
            $scope.PrdList = res.Table2;
        }, function myError(response) {
            $scope.PrdDet = response.statusText;
        });


    };

    $scope.Clear = function () {

        $scope.WarehouseReport = [];

    };
    $scope.GetList();

    $scope.TmpItems = [];
    $scope.CalculateRow = function () {
        $scope.TmpItems = [];
        angular.forEach($scope.PrdList, function (item, index) {
            if (parseInt(item.Qty) > 0) {
                $scope.TmpItems.push({ "PID": item.Pid, "SKU": item.SKU, "PName": item.PName, "Qty": item.Qty });
            }
        });

    }

    $scope.ConvertSKUQty = function (products) {
        return products.map(function (item) {
            return item.PID + ':' + item.Qty;
        }).join(',');
    };

    $scope.SaveInward = function () {
        console.log($scope.TmpItems)
        if ($scope.txtFCode=='0')
        {
            alert("Select Warehouse");
            return false;
        }
        if ($scope.TmpItems.length < 1) {
            alert("Select Atleast One product");
            return false;
        }
        var PrdInf = $scope.ConvertSKUQty($scope.TmpItems);
        $http({
            method: "POST",
            url: "../api/Retail/RVStockInward",
            params: {
                Action: "Save",
                FCode: $scope.txtFCode,
                SKU: PrdInf,
                Qty: '0',
                RefNo: $scope.InwardNo,
                Remarks: !$scope.txtRemarks ? '-' : $scope.txtRemarks,
                SessId: makeid(),
                SessUser: 'Admin'
            }
        }).then(function mySuccess(response) {
            console.log(response.data);
            $scope.loader = false;
            var res = response.data;
            if(res.Table[0].Res=='Success')
            {
                alert(res.Table[0].Err);
                $route.reload();
            }
            
        }, function myError(response) {
            $scope.PrdDet = response.statusText;
        });
    }
});

app.controller("StockAdjustmentController", function ($http, $scope, $window, $rootScope, $route) {

    $scope.WarehouseReport = [];

    function GetExactDate(inputDate) {

        if (!inputDate) return "";

        var date = new Date(inputDate);

        var year = date.getFullYear();
        var month = String(date.getMonth() + 1).padStart(2, '0');
        var day = String(date.getDate()).padStart(2, '0');

        return year + '-' + month + '-' + day;
    }

    $scope.GetList = function () {

        //$scope.txtFCode = "0";
        //$scope.txtSKU = "0";
        //$scope.txtQty = "0";
        $scope.txtRefNo = "0";
        $scope.txtRemarks = "0";
        $scope.SessId = "0";
        $scope.SessUser = "0";

        $http({
            method: "POST",
            url: "../api/Retail/RVStockInward",
            params: {
                Action: "New Adjustment",
                FCode: '0',
                SKU: '0',
                Qty: '0',
                RefNo: $scope.txtRefNo,
                Remarks: $scope.txtRemarks,
                SessId: $scope.SessId,
                SessUser: $scope.SessUser
            }
        }).then(function mySuccess(response) {
            console.log(response.data);
            $scope.loader = false;
            var res = response.data;
            $scope.AdjustmentNo = res.Table[0].RefNo;
            $scope.AdjustmentDate = res.Table[0].RefDate;
            $scope.WHList = res.Table1;
            $scope.PrdList = res.Table2;
        }, function myError(response) {
            $scope.PrdDet = response.statusText;
        });


    };

    $scope.Clear = function () {

        $scope.WarehouseReport = [];

    };
    $scope.GetList();

    $scope.TmpItems = [];
    $scope.CalculateRow = function () {
        $scope.TmpItems = [];
        angular.forEach($scope.PrdList, function (item, index) {
            if (parseInt(item.Qty) > 0) {
                $scope.TmpItems.push({ "PID": item.Pid, "SKU": item.SKU, "PName": item.PName, "Qty": item.Qty });
            }
        });

    }

    $scope.ConvertSKUQty = function (products) {
        return products.map(function (item) {
            return item.PID + ':' + item.Qty;
        }).join(',');
    };

    $scope.SaveAdjustment = function () {
        if (!$scope.txtFCode || $scope.txtFCode == '2') {
            alert("Select Warehouse");
            return false;
        }
        if (!$scope.txtSKU || $scope.txtSKU == '2') {
            alert("Select Product");
            return false;
        }
        if (!$scope.txtAdjType) {
            alert("Select Adjustment Type");
            return false;
        }
        if (!$scope.txtAdjQty || $scope.txtAdjQty=='0') {
            alert("Select Adjustment Quantity");
            return false;
        }

        
        var PrdInf = $scope.txtSKU + ':' + $scope.txtAdjQty;
        $http({
            method: "POST",
            url: "../api/Retail/RVStockInward",
            params: {
                Action: "SaveAdjustment",
                FCode: $scope.txtFCode,
                SKU: PrdInf,
                Qty: $scope.txtAdjType,
                RefNo: $scope.AdjustmentNo,
                Remarks: !$scope.txtRemarks ? '-' : $scope.txtRemarks,
                SessId: makeid(),
                SessUser: 'Admin'
            }
        }).then(function mySuccess(response) {
            console.log(response.data);
            $scope.loader = false;
            var res = response.data;
            //if (res.Table[0].Res == 'Success') {
                alert(res.Table[0].Err);
                $route.reload();
            //}

        }, function myError(response) {
            $scope.PrdDet = response.statusText;
        });
    }

    $scope.GetStock = function ()
    {
        if (!$scope.txtFCode || $scope.txtFCode=='2')
        {
            alert("Select Warehouse");
            return false;
        }
        if (!$scope.txtSKU || $scope.txtSKU=='2') {
            alert("Select Product");
            return false;
        }
        if (!$scope.txtAdjType) {
            alert("Select Adjustment Type");
            return false;
        }
        $scope.txtQty = $scope.txtAdjType;
        $scope.txtRefNo = "0";
        $scope.txtRemarks = "0";
        $scope.SessId = "0";
        $scope.SessUser = "0";

        $http({
            method: "POST",
            url: "../api/Retail/RVStockInward",
            params: {
                Action: "Get Stock",
                FCode: $scope.txtFCode,
                SKU: $scope.txtSKU,
                Qty: $scope.txtQty,
                RefNo: $scope.txtRefNo,
                Remarks: $scope.txtRemarks,
                SessId: $scope.SessId,
                SessUser: $scope.SessUser
            }
        }).then(function mySuccess(response) {
            console.log(response.data);
            $scope.loader = false;
            var res = response.data;
            $scope.CurrentStock = res.Table[0].AvlQty;
            $scope.AdjustmentNo = res.Table1[0].RefNo;
            $scope.AdjustmentDate = res.Table1[0].RefDate;
        }, function myError(response) {
            $scope.PrdDet = response.statusText;
        });
    }

    
});


app.controller('StockLevelController', function ($http, $scope, $window, $rootScope, $route) {
    /*
    $scope.WHList = [];
    $scope.PrdList = [];
    $scope.StockList = [];

    $scope.txtFCode = '';
    $scope.txtSKU = '';
    $scope.txtStatus = '';
    $scope.txtSearch = '';


    // Sample Stock Data

    $scope.StockList = [
        {
            WarehouseName: 'Main Warehouse',
            PName: 'Rajula Pulao Kit',
            SKU: 'RV001',
            Category: 'Food',
            OpeningStock: 100,
            InwardQty: 50,
            OutwardQty: 20,
            AdjustmentQty: 5,
            AvailableStock: 135,
            MinStock: 20,
            MaxStock: 200
        },
        {
            WarehouseName: 'Main Warehouse',
            PName: 'A2 Desi Cow Ghee',
            SKU: 'RV002',
            Category: 'Grocery',
            OpeningStock: 50,
            InwardQty: 10,
            OutwardQty: 45,
            AdjustmentQty: 0,
            AvailableStock: 15,
            MinStock: 20,
            MaxStock: 100
        },
        {
            WarehouseName: 'Branch Warehouse',
            PName: 'Premium Rice',
            SKU: 'RV003',
            Category: 'Food',
            OpeningStock: 30,
            InwardQty: 10,
            OutwardQty: 40,
            AdjustmentQty: 0,
            AvailableStock: 0,
            MinStock: 10,
            MaxStock: 80
        }
    ];


    // Get Stock Status

    $scope.GetStockStatus = function (item) {

        if (Number(item.AvailableStock) <= 0) {
            return 'Out of Stock';
        }

        if (Number(item.AvailableStock) <= Number(item.MinStock)) {
            return 'Low Stock';
        }

        return 'In Stock';

    };


    // Set Status

    angular.forEach($scope.StockList, function (item) {
        item.Status = $scope.GetStockStatus(item);
    });


    // Filter Stock Level

    $scope.GetStockLevel = function () {

        // Replace with your WebAPI call.
        // Example:
        //
        // $http.get('../api/Retail/StockLevel', {
        //     params: {
        //         Action: 'GET',
        //         Fcode: $scope.txtFCode,
        //         Pid: $scope.txtSKU
        //     }
        // }).then(function(response) {
        //     $scope.StockList = response.data.Table;
        //     angular.forEach($scope.StockList, function(item) {
        //         item.Status = $scope.GetStockStatus(item);
        //     });
        // });

        var filtered = $scope.StockList;

        if ($scope.txtFCode) {
            var warehouse = $filter('filter')($scope.WHList, {
                Fcode: $scope.txtFCode
            })[0];

            if (warehouse) {
                filtered = $filter('filter')(filtered, {
                    WarehouseName: warehouse.fname
                });
            }
        }

        if ($scope.txtSKU) {
            filtered = $filter('filter')(filtered, function (item) {
                return item.ProductId == $scope.txtSKU;
            });
        }

        $scope.StockList = angular.copy(filtered);

    };


    // Status Count

    $scope.GetStatusCount = function (status) {

        var count = 0;

        angular.forEach($scope.StockList, function (item) {
            if (item.Status == status) {
                count++;
            }
        });

        return count;

    };


    // Reset Filters

    $scope.ResetFilter = function () {

        $scope.txtFCode = '';
        $scope.txtSKU = '';
        $scope.txtStatus = '';
        $scope.txtSearch = '';

    };


    // Print

    $scope.PrintReport = function () {

        window.print();

    };


    // Export Excel-

    $scope.ExportExcel = function () {

        var html = document.getElementById('StockLevelTable').outerHTML;

        var blob = new Blob(
            ['\ufeff', html],
            { type: 'application/vnd.ms-excel' }
        );

        var url = URL.createObjectURL(blob);

        var a = document.createElement('a');

        a.href = url;
        a.download = 'Rajavindhu_Stock_Level.xls';

        document.body.appendChild(a);
        a.click();

        document.body.removeChild(a);

        URL.revokeObjectURL(url);

    };
    */
    $scope.GetList = function () {

        
        $http({
            method: "POST",
            url: "../api/Retail/RVStockLevel",
            params: {
                Action: "Summary",
                FCode: '0',
                FromDate: '0',
                ToDate: '0'
            }
        }).then(function mySuccess(response) {
            console.log(response.data);
            $scope.loader = false;
            var res = response.data;
            $scope.StockList = res.Table;
            
        }, function myError(response) {
            $scope.PrdDet = response.statusText;
        });


    };

    
    $scope.GetList();

    $scope.GetStockStatus = function (item) {

        if (Number(item.Balance) <= 0) {
            return 'Out of Stock';
        }

        if (Number(item.Balance) <= Number(100)) {
            return 'Low Stock';
        }

        return 'In Stock';

    };

});


app.controller("StockMovementReportController", function ($http, $scope, $window, $rootScope, $route) {

    // DEFAULT TAB

    $scope.activeTab = "INWARD";

    // MASTER DATA

    $scope.WHList = [];
    $scope.PrdList = [];

    // REPORT DATA

    $scope.InwardList = [];
    $scope.OutwardList = [];
    $scope.AdjustmentList = [];

    // SUMMARY DATA

    $scope.InwardSummary = {};
    $scope.OutwardSummary = {};
    $scope.AdjustmentSummary = {};

    // FILTER OBJECTS

    $scope.InwardFilter = {};
    $scope.OutwardFilter = {};
    $scope.AdjustmentFilter = {};

    // TAB CHANGE

    $scope.ChangeTab = function (tab) {

        $scope.activeTab = tab;

        if (tab == "INWARD") {
            $scope.GetInwardReport();
        }
        else if (tab == "OUTWARD") {
            $scope.GetOutwardReport();
        }
        else if (tab == "ADJUSTMENT") {
            $scope.GetAdjustmentReport();
        }

    };


    // INWARD REPORT

    $scope.GetInwardReport = function () {

        // Call your Stock Inward Report API here

        // Expected response:
        // $scope.InwardList = response.Table;
        // $scope.InwardSummary = response.Table1;
        
        $http({
            method: "POST",
            url: "../api/Retail/RVStockMovement",
            params: {
                Action: "Stock Inward",
                FCode: !$scope.InwardFilter.FCode ? '0' : $scope.InwardFilter.FCode,
                SKU: !$scope.InwardFilter.SKU ? '0' : $scope.InwardFilter.SKU,
                FromDate: !$scope.InwardFilter.FromDate ? '2000-01-01' : $scope.InwardFilter.FromDate,
                ToDate: !$scope.InwardFilter.ToDate ? '3333-12-25' : $scope.InwardFilter.ToDate
            }
        }).then(function mySuccess(response) {
            console.log(response.data);
            $scope.loader = false;
            var res = response.data;
            $scope.InwardList = res.Table;
            $scope.WHList = res.Table1;
            $scope.PrdList = res.Table2;
        }, function myError(response) {
            $scope.PrdDet = response.statusText;
        });


    };

    $scope.GetInwardReport();
    // OUTWARD REPORT

    $scope.GetOutwardReport = function () {

        // Call your Stock Outward Report API here

        // Expected response:
        // $scope.OutwardList = response.Table;
        // $scope.OutwardSummary = response.Table1;

        $http({
            method: "POST",
            url: "../api/Retail/RVStockMovement",
            params: {
                Action: "Stock Outward",
                FCode: !$scope.OutwardFilter.FCode ? '0' : $scope.OutwardFilter.FCode,
                SKU: !$scope.OutwardFilter.SKU ? '0' : $scope.OutwardFilter.SKU,
                FromDate: !$scope.OutwardFilter.FromDate ? '2000-01-01' : $scope.OutwardFilter.FromDate,
                ToDate: !$scope.OutwardFilter.ToDate ? '3333-12-25' : $scope.OutwardFilter.ToDate
            }
        }).then(function mySuccess(response) {
            console.log(response.data);
            $scope.loader = false;
            var res = response.data;
            $scope.OutwardList = res.Table;

        }, function myError(response) {
            $scope.PrdDet = response.statusText;
        });

    };


    // ADJUSTMENT REPORT

    $scope.GetAdjustmentReport = function () {

        // Call your Stock Adjustment Report API here

        // Expected response:
        // $scope.AdjustmentList = response.Table;
        // $scope.AdjustmentSummary = response.Table1;

        $http({
            method: "POST",
            url: "../api/Retail/RVStockMovement",
            params: {
                Action: "Stock Adjustment",
                FCode: !$scope.AdjustmentFilter.FCode ? '0' : $scope.AdjustmentFilter.FCode,
                SKU: !$scope.AdjustmentFilter.AdjType ? '0' : $scope.AdjustmentFilter.AdjType,
                FromDate: !$scope.AdjustmentFilter.FromDate ? '2000-01-01' : $scope.AdjustmentFilter.FromDate,
                ToDate: !$scope.AdjustmentFilter.ToDate ? '3333-12-25' : $scope.AdjustmentFilter.ToDate
            }
        }).then(function mySuccess(response) {
            console.log(response.data);
            $scope.loader = false;
            var res = response.data;
            $scope.AdjustmentList = res.Table;

        }, function myError(response) {
            $scope.PrdDet = response.statusText;
        });

    };


    // RESET FILTERS

    $scope.ResetFilter = function (type) {

        if (type == "INWARD") {

            $scope.InwardFilter = {};

            $scope.GetInwardReport();

        }
        else if (type == "OUTWARD") {

            $scope.OutwardFilter = {};

            $scope.GetOutwardReport();

        }
        else if (type == "ADJUSTMENT") {

            $scope.AdjustmentFilter = {};

            $scope.GetAdjustmentReport();

        }

    };


    // PRINT REPORT

    $scope.PrintReport = function () {

        window.print();

    };


    // EXPORT REPORT

    $scope.ExportReport = function (type) {

        var tableId = "";

        if (type == "INWARD") {
            tableId = "inwardReportTable";
        }
        else if (type == "OUTWARD") {
            tableId = "outwardReportTable";
        }
        else {
            tableId = "adjustmentReportTable";
        }

        // Connect your Excel export function here.
        // Example: ExportToExcel(tableId);

    };

});

