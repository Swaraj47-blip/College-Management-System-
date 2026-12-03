// Show welcome message

function welcomeMessage() {

    alert("Welcome to Swaraj Project!");

}
function welcomeMessage() {

    alert("Welcome to College Management System!");

}

function showCourse() {

    alert("Courses Available:\n\nB.Tech\nBCA\nBBA\nMCA\nMBA\nPolytechnic");

}
function login(){

    let username =
    document.getElementById("username").value;

    let password =
    document.getElementById("password").value;

    if(username=="admin" && password=="1234"){

        alert("Login Successful");

        window.location.href="dashboard.html";

    }

    else{

        alert("Invalid Username or Password");

    }

}