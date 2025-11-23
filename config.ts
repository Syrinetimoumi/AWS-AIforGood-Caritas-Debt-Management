//export const CONFIG = {
    // Feature Flags
    //USE_MOCK_BACKEND: true, // Set to false when real API Gateway is deployed
  
  //USE_MOCK_BACKEND: false,
  

    // AWS Configuration
   // AWS_REGION: 'eu-central-1',
   // S3_BUCKET_NAME: 'caritas-ai-solution',
    
    // API Endpoints (Placeholders for your future API Gateway)
    //API_BASE_URL: 'https://api.your-gateway-url.com/v1',
   // API_BASE_URL: 'https://n0gwbjt535.execute-api.us-east-1.amazonaws.com/prod',
 // };
//export const CONFIG = {
 // USE_MOCK_BACKEND:  true,
  //API_BASE_URL: ''
//};
export const CONFIG = {
    USE_MOCK_BACKEND: true,  // ← Change to false
    API_BASE_URL: 'https://n0gwbjt535.execute-api.us-east-1.amazonaws.com/prod',  // Your AWS URL
    USE_AWS_EXPORT: true
}