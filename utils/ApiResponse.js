class ApiResponse {
    constructor(statusCode, data, message = "success"){
        this.statusCode = statusCode;
        this.data = data;
        this.message = message;
        this.success = statusCode < 400
    }
}

export {ApiResponse}

//custom api response banaya kyuki ham har bar ek standard reponse generate kerk dena chahate h na ki kuch bhi 
//maintain consitency 