import apiClient from "./client";


export async function getThreatIndicators(){

    const response = await apiClient.get(
        "/indicators"
    );

    return response.data;

}