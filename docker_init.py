#SOURCES
#https://docs.python.org/3/library/argparse.html
#https://www.geeksforgeeks.org/python/command-line-arguments-in-python/
#https://www.askpython.com/python-modules/terminate-python-subprocesses-with-shelltrue
import argparse
import subprocess

DOCKER_COMPOSE = "docker compose up"
commands = {
    "all": "cd otp && docker build -t otp_trojmiasto . && cd .. && cd src/backend/OtpPassthrough && docker build -t otp_passthrough . && cd ../../",
    "otp_trojmiasto": "cd otp && docker build -t otp_trojmiasto . && cd ..",
    "otp_graphql": "cd src/backend/OtpPassthrough && docker build -t otp_passthrough . && cd ..",
    "frontend": "cd src/frontend/frontend_ui && docker build -t frontend . && cd .."
}

def build_image(args : str):
    option = args.build if args.build != None else "all"
    command = commands.get(option)
    #Building images
    process = subprocess.Popen(command, shell=True)
    process.wait()
    process.terminate()
    # if args.compose:
    #     #Compose
    #     process = subprocess.Popen(DOCKER_COMPOSE, shell=True)
    #     process.terminate()
    #     process.wait()
    #     print(f"Process returned with code: {process.returncode}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("-b", "--build", help="Builds the specified service image", choices=["all", "otp_trojmiasto", "otp_graphql", "frontend"])
    #parser.add_argument("--compose", help="Runs the <docker compose up> command", action="store_true")
    args = parser.parse_args()
    build_image(args)
