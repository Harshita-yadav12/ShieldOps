import axios from "./client";


export async function getSecurityLogs(){

    const response = await axios.get(
        "/logs"
    );

    return response.data;

}