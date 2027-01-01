import json
import base64
import os
import re
import argparse


def validate_email(email):
    """Check if the email is valid."""
    if not re.match(r"[^@]+@[^@]+\.[^@]+", email):
        raise ValueError(f"Invalid email format for {email}.")


def print_dictionary(prompt, data):
    print("-----------------------------------------------")
    print(prompt)
    print(json.dumps(data, indent=4))


def main():
    parser = argparse.ArgumentParser(description="Add multiple users to TEST_ACCOUNTS environment variable.")
    parser.add_argument("--emails", nargs='+', required=True, help="User emails separated by space.")
    parser.add_argument("--passwords", nargs='+', required=True, help="User passwords separated by space.")
    parser.add_argument("--providers", nargs='+', required=True, help="User authentication providers separated by space.")
    parser.add_argument("--secrets", nargs='*', action='append', required=True,
                        help="One user's secrets separated by space, formatted as 'provider:secret'. Repeat --secrets "
                             "once for each email, in the same order, and leave it empty for a user without secrets.")
    args = parser.parse_args()

    if not (len(args.emails) == len(args.passwords) == len(args.providers)):
        raise ValueError("The number of emails, passwords, and providers should match.")

    if len(args.secrets) != len(args.emails):
        raise ValueError(f"Repeat --secrets once for each email, in the same order: got {len(args.emails)} emails "
                         f"and {len(args.secrets)} --secrets.")

    for email in args.emails:
        validate_email(email)

    print("This script will help you generate a base64 encoded string that can be used to set the TEST_ACCOUNTS "
          "environment variable.")
    print("The TEST_ACCOUNTS environment variable is used to authenticate users in the test environment.")

    if base64string := os.environ.get('TEST_ACCOUNTS', ''):
        decoded_bytes = base64.b64decode(base64string)
        decoded_string = decoded_bytes.decode('utf-8')
        accounts = json.loads(decoded_string)
    else:
        accounts = {}

    print_dictionary("Current data:", accounts)

    for email, password, provider, secrets in zip(args.emails, args.passwords, args.providers, args.secrets):
        if email not in accounts:
            accounts[email] = {'provider': provider, 'password': password, 'secret': {}}
        else:
            accounts[email]['provider'] = provider
            accounts[email]['password'] = password

        # Handle secrets
        for secret in secrets:
            provider_name, secret_value = secret.split(':')
            accounts[email]['secret'][provider_name] = secret_value

    serialized_data = json.dumps(accounts).encode('utf-8')

    print_dictionary("New data:", accounts)
    print("-----------------------------------------------")

    base64_encoded = base64.b64encode(serialized_data)

    print("Base64 Encoded Serialized Data:")
    print(base64_encoded.decode())


if __name__ == "__main__":
    main()
