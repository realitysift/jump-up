import ctypes as C, base64, json, subprocess
def require(ok,msg):
    if not ok: raise ValueError(msg)

def bind(lib,symbol,ret,*args):
    f=getattr(lib,symbol)
    f.restype=ret
    f.argtypes=args
    return f

def jsc(program,raw):
    lib=C.CDLL('libjavascriptcoregtk-4.1.so.0')
    P=C.c_void_p
    ctx=bind(lib,'jsc_context_new',P)()
    evaluate=bind(lib,'jsc_context_evaluate',P,P,C.c_char_p,C.c_ssize_t)
    exception=bind(lib,'jsc_context_get_exception',P,P)
    release=bind(lib,'g_object_unref',None,P)
    free=bind(lib,'g_free',None,P)
    code=program.encode()+b"\nexercise(new Float32Array(Uint8Array.fromBase64('"+base64.b64encode(raw)+b"').buffer))"
    value=evaluate(ctx,code,len(code))
    try:
        err=exception(ctx)
        text=bind(lib,'jsc_exception_to_string' if err else 'jsc_value_to_string',P,P)(err or value)
        message=C.string_at(text).decode()
        free(text)
        require(not err,message)
        return json.loads(message)
    finally:
        if value:release(value)
        release(ctx)

def node(program,raw):
    code=program+"""\nconst bytes=require('fs').readFileSync(0)
process.stdout.write(exercise(new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4)))"""
    return json.loads(subprocess.check_output(['node','-e',code],input=raw))
