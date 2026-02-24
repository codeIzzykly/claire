export const FaceMatcher = {
    initialized: false,
    matcher: null,

    async init() {
        if (this.initialized) return;
        

        const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';
        
        try {
            await Promise.all([
                faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
                faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
                faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL)
            ]);
            this.initialized = true;
        } catch (err) {
            console.error("FaceAPI Load Error:", err);
            throw err;
        }
    },

    async updateMatcher(students) {
        if (!students || students.length === 0) {
            this.matcher = null;
            return;
        }
        
        const labeledDescriptors = students
            .filter(s => s.descriptor && s.descriptor.length > 0)
            .map(s => {

                const desc = new Float32Array(Object.values(s.descriptor));
                return new faceapi.LabeledFaceDescriptors(s.lrn, [desc]);
            });

        if (labeledDescriptors.length > 0) {
            this.matcher = new faceapi.FaceMatcher(labeledDescriptors, 0.6);
        } else {
            this.matcher = null;
        }
    },

    async getDescriptorFromVideo(videoEl) {
        if (!this.initialized) return null;
        
        try {
            const detection = await faceapi.detectSingleFace(videoEl, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptor();
            
            return detection ? detection.descriptor : null;
        } catch (e) {
            console.warn("Detection failed in frame:", e);
            return null;
        }
    }
};
