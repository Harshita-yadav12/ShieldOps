import apiClient from "./client";
import api from "./axios";

// Dashboard summary
export async function getDashboardSummary() {
  const response = await apiClient.get("/dashboard/summary");
  return response.data;
}

// Severity distribution
export async function getSeverityDistribution() {
  const response = await apiClient.get(
    "/dashboard/severity-distribution"
  );
  return response.data;
}

// Threat trend
export async function getThreatTrend(days = 7) {
  const response = await apiClient.get("/dashboard/threat-trend", {
    params: { days },
  });

  return response.data;
}

// Recent alerts
export async function getRecentAlerts() {
  const response = await apiClient.get("/alerts", {
    params: {
      page: 1,
      page_size: 5,
    },
  });

  return response.data;
}
export const getRecentLogs = async () => {
  const response = await apiClient.get("/logs?page=1&page_size=5");
  return response.data.items;
};
export const getAlerts = async (page = 1, pageSize = 100) => {

  const response = await apiClient.get(
    "/alerts",
    {
      params:{
        page,
        page_size: pageSize
      }
    }
  );

  return response.data.items;
};
export const updateAlertStatus = async (id, status) => {
  const response = await apiClient.patch(
    `/alerts/${id}/status`,
    {
      status,
    }
  );

  return response.data;
};
export const getLogs = async (params = {}) => {
  const response = await apiClient.get("/logs", {
    params,
  });

  return response.data;
};


export const uploadLogs = async (file) => {

  const formData = new FormData();

  formData.append(
    "file",
    file
  );


  const response = await api.post(
    "/logs/bulk-upload",
    formData,
    {
      headers:{
        "Content-Type":"multipart/form-data"
      }
    }
  );


  return response.data;

};
export const getAllAlerts = async () => {
  const response = await apiClient.get(
    "/alerts?page=1&page_size=100"
  );

  return response.data.items;
};
