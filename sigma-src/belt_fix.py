"""The shared 'In practice' paragraph was written for the Yellow Belt course and says so. Each other belt names itself."""
OLD = 'added to the Yellow Belt course'
def fix(lessons, belt):
    new = 'added to the %s course' % belt
    def walk(v):
        if isinstance(v, str): return v.replace(OLD, new) if OLD in v else v
        if isinstance(v, list): return [walk(x) for x in v]
        if isinstance(v, tuple): return tuple(walk(x) for x in v)
        if isinstance(v, dict): return {k: walk(x) for k, x in v.items()}
        return v
    for les in lessons:
        for k in list(les.keys()):
            les[k] = walk(les[k])
