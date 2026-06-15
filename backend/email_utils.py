import smtplib
from email.message import EmailMessage
import os
from dotenv import load_dotenv

load_dotenv()

def send_real_email(to_email: str, subject: str, body: str):
    sender_email = os.getenv("EMAIL_SENDER")
    sender_password = os.getenv("EMAIL_PASSWORD") # This must be an App Password, not regular password
    
    if not sender_email or not sender_password:
        print("Missing EMAIL_SENDER or EMAIL_PASSWORD in .env file. Falling back to mock email.")
        return False
        
    try:
        msg = EmailMessage()
        msg.set_content(body)
        msg['Subject'] = subject
        msg['From'] = sender_email
        msg['To'] = to_email

        # Connect to Gmail's SMTP server
        server = smtplib.SMTP_SSL('smtp.gmail.com', 465)
        server.login(sender_email, sender_password)
        server.send_message(msg)
        server.quit()
        print(f"Real email successfully sent to {to_email}!")
        return True
    except Exception as e:
        print(f"Failed to send email: {e}")
        return False
