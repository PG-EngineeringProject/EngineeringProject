# PGMaps
### PGMaps to narzędzie wspomagające poruszanie się środkami transportu publicznego, oferujące informacje na temat
### obiektów komunikacji miejskiej, wzbogacone informacjami na temat stacji oraz rowerów miejskich MEVO. 
### Informacje o przystankach, rozkładach i najbliższych odjazdach, a także planowanie podróży przedstawione w czytelnym
### i responsywnym interfejsie.

## Prerequisites
### Docker - Available: https://www.docker.com/products/docker-desktop/) 
### Python 3.14 - Available: https://www.python.org/downloads/release/python-3140/

## Step by step launch
#### 1. Clone the repository:
```sh
git clone https://github.com/PG-EngineeringProject/EngineeringProject
```
#### Or download it with zip
#### Once you obtained the project files navigate to root directory and open the terminal. Assuming you
#### sucessfully downloaded Python (and the docker is running), copy paste the following command to your terminal:

```sh
python docker_init.py
```
#### It will take some time, but eventually the docker images will be ready. Then all you have to do is type on the current directory:

```sh
docker compose up
```

## Technological Stack
### Java with Spring Boot as backend application
### Typescript with React as a presentation layer
### OpenTripPlanner along with API ZTM Gdańsk and API MEVO as data suppliers
### Application fully containerized with Docker

## Tools
#### OTP - https://docs.opentripplanner.org/en/latest/
#### API ZTM Gdańsk - https://ckan.multimediagdansk.pl/dataset/tristar
#### API MEVO - https://rowermevo.pl/open-data/realtime
#### Docker - https://www.docker.com/
