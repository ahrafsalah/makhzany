import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const baseURL = rawBaseUrl.replace(/\/+$/, "");

const http = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json"
  }
});

// Request Interceptor: ضبط Headers أو التوكن إن وُجد مستقبلاً
http.interceptors.request.use(
  (config) => {
    // const token = localStorage.getItem("mkhzny_token");
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: توحيد معالجة الأخطاء وإخراج رسالة واضحة
http.interceptors.response.use(
  (response) => response,
  (error) => {
    const isTimeout = error.code === "ECONNABORTED";
    const isNetworkError = !error.response;

    let message = "حدث خطأ غير متوقع أثناء الاتصال بالخادم";

    if (isTimeout) {
      message = "انتهت مهلة الاتصال بالخادم، حاول مرة أخرى";
    } else if (isNetworkError) {
      message = "تعذر الوصول إلى الخادم، تأكد من الاتصال بالإنترنت أو تشغيل الـ Backend";
    } else {
      const serverData = error.response?.data;
      message =
        serverData?.message ||
        `فشل تنفيذ الطلب (رمز الحالة: ${error.response.status})`;
    }

    const normalizedError = new Error(message);
    normalizedError.status = error.response?.status || null;
    normalizedError.data = error.response?.data || null;
    normalizedError.originalError = error;

    return Promise.reject(normalizedError);
  }
);

export default http;