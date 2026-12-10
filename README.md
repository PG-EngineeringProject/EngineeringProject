# PGMaps
#### PGMaps to narzędzie wspomagające poruszanie się środkami transportu publicznego, oferujące informacje na temat obiektów komunikacji miejskiej, wzbogacone informacjami na temat stacji oraz rowerów miejskich MEVO. Informacje o przystankach, rozkładach i najbliższych odjazdach, a także planowanie podróży przedstawione w czytelnym i responsywnym interfejsie.
#### PGMaps is a public transport support tool that gathers all the necessary information a passanger may consider valuable during trip planning process. It shares information about:
* Bus and tram stops along with real time data of upcoming departures
* Schedules for the next 7 days from any chosen stop
#### Moreover PGMaps support trip planning from any start stop to any available destination stop, providing a wide range of trip options for the user. Distinguishing feature of PGMaps is its integration with metropolitan bike service - MEVO, which provides real time data about available stations and bikes via API.

## Prerequisites
* #### Docker: https://www.docker.com/products/docker-desktop/
* #### Python 3.14: https://www.python.org/downloads/release/python-3140/

## Installation
#### 1. Clone the repository:
```sh
git clone https://github.com/PG-EngineeringProject/EngineeringProject
```
#### 2. Or download the zip file.
#### Once you obtained the project files navigate to root directory and open the terminal. Assuming you sucessfully downloaded Python (and the docker is running), copy paste the following command to your terminal:

```sh
python docker_init.py
```

```sh
docker compose up
```

> [!NOTE]
> Take into account, that it will take some time both for the images to build and containers to start. Open Trip Planner has to fetch all the necessary data and initialize it's structure. 

## Once all the containers are up and running you can start planning your trip under the address:

http://localhost:3000

## Technological Stack
* Java with Spring Boot as backend application
* Typescript with React as a presentation layer
* OpenTripPlanner along with API ZTM Gdańsk and API MEVO as data suppliers
* Application fully containerized with Docker

## Tools
#### OTP - https://docs.opentripplanner.org/en/latest/
#### API ZTM Gdańsk - https://ckan.multimediagdansk.pl/dataset/tristar
#### API MEVO - https://rowermevo.pl/open-data/realtime
#### Docker - https://www.docker.com/

## License
MIT
