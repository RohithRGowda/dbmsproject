
const emailregex = /^[^@]+@+[^@]+\.[a-z A-Z]{2,}$/;
const isValidEmail =(email) =>{
    return emailregex.test(email);
}

const passwdregex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^*&]).{8,10}$/;
const isValidPasswd = (passwd) =>{
    return passwdregex.test(passwd)
}

 
module.exports ={isValidEmail,isValidPasswd}