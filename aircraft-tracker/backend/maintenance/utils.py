from datetime import date, timedelta

DUE_SOON_DAYS = 14   # 14 naal-ku ulla due na "Due Soon"
DUE_SOON_HOURS = 10  # 10 flight hours-ku ulla due na "Due Soon"


def get_status(task):
    """Return: overdue / due_soon / upcoming / inactive"""
    if not task.is_active:
        return "inactive"

    today = date.today()
    hours_now = task.aircraft.total_flight_hours
    status = "upcoming"

    if task.next_due_date:
        if task.next_due_date < today:
            return "overdue"
        if task.next_due_date <= today + timedelta(days=DUE_SOON_DAYS):
            status = "due_soon"

    if task.next_due_hours is not None:
        if hours_now >= task.next_due_hours:
            return "overdue"
        if task.next_due_hours - hours_now <= DUE_SOON_HOURS:
            status = "due_soon"

    return status