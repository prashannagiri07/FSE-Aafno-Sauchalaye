# GoCab - Taxi Booking System

A desktop app to book taxis, made with **Python, Tkinter and MySQL**.

## Who can do what
- **Customer:** book a ride, pay by Cash or Online, see own rides
- **Driver:** accept ride requests, finish trips, confirm cash
- **Admin:** manage users, bookings and payments

## How to run
1. Put all the `.py` files in one folder.
2. Set your MySQL user and password in `database.py`.
3. Start MySQL, then install the package:
   ```
   python -m pip install mysql-connector-python
   ```
4. Run:
   ```
   python payment.py
   ```

The database and tables are created automatically.
Admin login is set in `login.py` (`ADMIN` settings).

## Files
| File | Purpose |
|---|---|
| `payment.py` | Start here (adds Cash / Online payment) |
| `login.py` | Login and sign-up |
| `database.py` | MySQL connection |
| `dashboard_data.py` | All database queries |
| `ui_common.py` | Shared screen layout |
| `customer_dashboard.py` | Customer screens |
| `driver_dashboard.py` | Driver screens |
| `admin_dashboard.py` | Admin screens |
| `main.py` | Starts the app without payments |

## Note
Online payment is a demo. No real money is used.

