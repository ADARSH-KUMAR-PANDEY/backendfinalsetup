class ApiError extends Error{
    constructor(statusCode, message="something went wrong", errors=[], stack=""){
        super(message);
        this.data=null;
        this.statusCode=statusCode;
        this.message=message;
        this.errors=errors;
        this.success=false;
        if(stack){
            this.stack=stack
        }else{
            Error.captureStackTrace(this, this.constructor)
        }
    }
}

export {ApiError}


// error class ko extend karo usme ek constructor h usme kuch parameters pass karo or us parameters ko this se overwrite karo 
//stack pe abhi dhyan mat do butt its impn for us while error handling 
