
import api from "@/api/client";

export interface Question {
    id: string;
    _id?: string;
    title: string;
    course: string;
    course_code?: string;
    year: string;
    semester: string;
    file_path?: string;
    description?: string;
    created_at?: string;
    downloads?: number;
    views?: number;
}

export interface TeacherStats {
    totalUploads: number;
    totalDownloads: number;
    pendingReview: number;
}

// Helper to normalize API data to frontend interface
const mapQuestion = (q: any): Question => ({
    ...q,
    id: q.id || q._id, // Map MongoDB _id to id
    file_path: q.file_path || q.filePath || q.file || q.path || q.url, // Handle different file path keys
    course_code: q.course_code || q.course, // Map course code
    semester: q.semester || "1st",
    downloads: q.downloads || q.downloadCount || 0, // Map API downloadCount
    views: q.views || 0,
});

export const questionsApi = {
    // Public / Student
    getAll: async () => {
        const response = await api.get<any[]>('/api/questions');
        return Array.isArray(response.data) ? response.data.map(mapQuestion) : [];
    },

    getRecent: async () => {
        const response = await api.get<any>('/api/student/recent');
        // Handle { data: [...] } wrapper or direct array
        const data = response.data;
        const list = Array.isArray(data) ? data : (data?.data && Array.isArray(data.data)) ? data.data : [];
        return list.map(mapQuestion);
    },

    search: async (query: string) => {
        const response = await api.get<any[]>('/api/questions', {
            params: { search: query }
        });
        return Array.isArray(response.data) ? response.data.map(mapQuestion) : [];
    },

    download: (id: string) => {
        // Returns the download URL
        return `/api/questions/${id}/download`;
    },

    // Bookmarks
    getBookmarks: async () => {
        const response = await api.get<any[]>('/api/student/bookmarks');
        return Array.isArray(response.data) ? response.data.map(mapQuestion) : [];
    },

    toggleBookmark: async (questionId: string, isBookmarked: boolean) => {
        if (isBookmarked) {
            await api.delete(`/api/student/bookmarks/${questionId}`);
        } else {
            await api.post(`/api/student/bookmarks/${questionId}`);
        }
    },

    // Teacher Public
    getTeacherStats: async () => {
        const response = await api.get<TeacherStats>('/api/teacher/stats');
        return response.data;
    },

    getTeacherUploads: async () => {
        const response = await api.get<any>('/api/teacher/uploads');
        const data = response.data;
        // User specified response has 'questions' array
        const list = Array.isArray(data) ? data
            : (data?.questions && Array.isArray(data.questions)) ? data.questions
                : (data?.data && Array.isArray(data.data)) ? data.data
                    : [];
        return list.map(mapQuestion);
    },

    upload: async (formData: FormData) => {
        const response = await api.post('/api/questions', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    delete: async (id: string) => {
        await api.delete(`/api/questions/${id}`);
    }
};
