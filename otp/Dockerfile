FROM eclipse-temurin:25-jre-alpine

WORKDIR /var/opentripplanner

RUN mkdir -p otp_data && \
    wget -O otp.jar https://github.com/opentripplanner/OpenTripPlanner/releases/download/v2.9.0/otp-shaded-2.9.0.jar && \
    wget -O otp_data/ztm-gdansk.gtfs.zip https://ckan.multimediagdansk.pl/dataset/c24aa637-3619-4dc2-a171-a23eec8f2172/resource/30e783e4-2bec-4a7d-bb22-ee3e3b26ca96/download/gtfsgoogle.zip && \
    wget -O otp_data/map.osm.pbf https://download.geofabrik.de/europe/poland/pomorskie-latest.osm.pbf

COPY ./router-config.json ./otp_data/router-config.json
COPY otp-config.json ./otp_data/otp-config.json

RUN java -Xmx4G -jar otp.jar --build --save /var/opentripplanner/otp_data

EXPOSE 8080

CMD ["java", "-Xmx4G", "-jar", "otp.jar", "--load", "/var/opentripplanner/otp_data", "--serve"]