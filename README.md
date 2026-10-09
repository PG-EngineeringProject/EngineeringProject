# EngineeringProject

### OTP image build
 `docker build -f ./otp/Dockerfile -t otp_trojmiasto ./otp`

### OtpPassthrough
`docker build -f ./src/backend\OtpPassthrough/Dockerfile -t otp_passthrough ./src/backend/OtpPassthrough`

### Redis Insight
 http://localhost:5540
 Add Database -> Then "127.0.0.1" must be changed for "redis" in the URL